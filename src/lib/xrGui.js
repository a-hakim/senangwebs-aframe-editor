/**
 * Placement rules for SenangStart XR GUI widgets added from the Add panel, so
 * a new widget lands somewhere it is visible and works without manual setup:
 *
 * - A cursor only works as a child of the camera, so it goes into the scene's
 *   camera (once per camera).
 * - With a flex container (or one of its items) selected, a widget goes into
 *   that container, which lays it out.
 * - Otherwise a widget is placed in front of the scene's camera, facing it,
 *   instead of at the origin (the floor, behind the default camera).
 */

export const FLEX_CONTAINER = 'a-sxr-flex-container';
export const CURSOR = 'a-sxr-cursor';

// How far in front of the camera a free-standing widget is placed (metres).
export const PLACEMENT_DISTANCE = 1.5;
// Vertical gap between widgets added one after another at the same spot.
export const STACK_STEP = 0.4;
const MAX_STACK = 20;

const round = (value) => Math.round(value * 100) / 100 || 0;

const isFlexContainer = (el) => el?.tagName?.toLowerCase() === FLEX_CONTAINER;

/**
 * The flex container a new widget would be added to, given the selection: the
 * selected container itself, or the container of a selected item.
 */
export function getFlexTarget(selectedEntity) {
  if (!selectedEntity?.isEntity) return null;
  if (isFlexContainer(selectedEntity)) return selectedEntity;
  if (isFlexContainer(selectedEntity.parentElement)) {
    return selectedEntity.parentElement;
  }
  return null;
}

/** The cursor already attached to a camera, if any. */
export function findCameraCursor(cameraEl) {
  return cameraEl?.querySelector?.(`${CURSOR}, [sxr-cursor]`) || null;
}

const isOccupied = (position, occupied) =>
  occupied.some((other) => other.distanceTo(position) < STACK_STEP / 2);

/**
 * Position and rotation that put a widget `distance` metres in front of the
 * camera at eye height, turned to face it. When `occupied` (world positions of
 * other widgets) already has one there, the widget goes below it instead, so
 * widgets added in a row stack into a readable column rather than overlap.
 */
export function placeInFrontOf(
  cameraEl,
  { distance = PLACEMENT_DISTANCE, occupied = [] } = {}
) {
  const object = cameraEl?.object3D;
  if (!object) {
    const position = new THREE.Vector3(0, 1.6, -distance);
    for (let i = 0; i < MAX_STACK && isOccupied(position, occupied); i++) {
      position.y -= STACK_STEP;
    }
    return {
      position: `${round(position.x)} ${round(position.y)} ${round(position.z)}`
    };
  }
  object.updateMatrixWorld(true);
  const position = new THREE.Vector3();
  object.getWorldPosition(position);
  // Object3D.getWorldDirection returns +Z; an entity looks down -Z.
  const forward = new THREE.Vector3();
  object.getWorldDirection(forward).negate();
  forward.y = 0;
  if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
  forward.normalize();
  position.addScaledVector(forward, distance);
  for (let i = 0; i < MAX_STACK && isOccupied(position, occupied); i++) {
    position.y -= STACK_STEP;
  }
  // Widgets face +Z, so turn that axis back toward the camera.
  const yaw = (Math.atan2(-forward.x, -forward.z) * 180) / Math.PI;
  const placement = {
    position: `${round(position.x)} ${round(position.y)} ${round(position.z)}`
  };
  if (round(yaw) !== 0) placement.rotation = `0 ${round(yaw)} 0`;
  return placement;
}

/**
 * Where to create an XR GUI widget. Returns either
 *   { existing }  - the camera already has a cursor; select it instead, or
 *   { parent, components, adoptCamera } - the createEntity definition
 *     parts. `adoptCamera` is set when the camera is the editor-managed default
 *     one, which has to become a scene entity to keep a cursor in saved scenes.
 */
export function getXRGuiPlacement(
  primitive,
  { selectedEntity, cameraEl, occupied = [] }
) {
  const components = { ...primitive.components };

  if (primitive.type === CURSOR) {
    if (!cameraEl) return { parent: null, components };
    const existing = findCameraCursor(cameraEl);
    if (existing) return { existing };
    return {
      parent: cameraEl,
      components,
      adoptCamera: isGeneratedCamera(cameraEl)
    };
  }

  const flex = getFlexTarget(selectedEntity);
  if (flex) {
    return {
      parent: flex,
      components
    };
  }

  return {
    parent: null,
    components: { ...placeInFrontOf(cameraEl, { occupied }), ...components }
  };
}

/** World positions of the XR GUI widgets placed directly in the scene. */
export function getPlacedWidgetPositions(sceneEl) {
  return Array.from(sceneEl?.children || [])
    .filter(
      (el) =>
        el.tagName.toLowerCase().startsWith('a-sxr-') &&
        el.tagName.toLowerCase() !== CURSOR &&
        el.object3D
    )
    .map((el) => {
      // A widget created moments ago has not applied its position attribute
      // to object3D yet; scene children are in world space, so use it.
      if (!el.hasLoaded) {
        let attribute = el.getAttribute('position') || {};
        if (typeof attribute === 'string') {
          attribute = AFRAME.utils.coordinates.parse(attribute);
        }
        const { x = 0, y = 0, z = 0 } = attribute;
        return new THREE.Vector3(x, y, z);
      }
      el.object3D.updateMatrixWorld(true);
      return el.object3D.getWorldPosition(new THREE.Vector3());
    });
}

/**
 * Whether the camera was generated rather than authored: A-Frame's injected
 * default camera (`aframe-injected`) or the editor-managed one. Saving and
 * exporting drop both, along with anything inside them.
 */
export function isGeneratedCamera(cameraEl) {
  return Boolean(
    cameraEl?.hasAttribute?.('aframe-injected') ||
      cameraEl?.getAttribute?.('data-aframe-inspector') === 'default-camera'
  );
}

/** Make a generated default camera a normal, saved scene entity. */
export function adoptDefaultCamera(cameraEl) {
  if (!cameraEl) return;
  cameraEl.removeAttribute('aframe-injected');
  if (cameraEl.getAttribute('data-aframe-inspector') === 'default-camera') {
    cameraEl.removeAttribute('data-aframe-inspector');
  }
}
