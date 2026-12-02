/* eslint-env jest */
import * as THREE from 'three';
import {
  adoptDefaultCamera,
  getFlexTarget,
  getXRGuiPlacement,
  placeInFrontOf
} from '../xrGui';

const fakeEntity = (tag, { attributes = {}, parent = null, id = '' } = {}) => ({
  isEntity: true,
  id,
  tagName: tag.toUpperCase(),
  parentElement: parent,
  attributes: { ...attributes },
  hasAttribute(name) {
    return name in this.attributes;
  },
  getAttribute(name) {
    return name in this.attributes ? this.attributes[name] : null;
  },
  removeAttribute(name) {
    delete this.attributes[name];
  },
  querySelector() {
    return this.cursor || null;
  }
});

const fakeCamera = (position, yawDegrees = 0, attributes) => {
  const camera = fakeEntity('a-entity', { attributes });
  camera.object3D = new THREE.Object3D();
  camera.object3D.position.set(...position);
  camera.object3D.rotation.y = (yawDegrees * Math.PI) / 180;
  return camera;
};

const button = {
  type: 'a-sxr-button',
  label: 'Button',
  components: { width: 1, value: 'Button' }
};
const cursor = { type: 'a-sxr-cursor', label: 'Cursor', components: {} };

describe('XR GUI placement', () => {
  beforeAll(() => {
    global.THREE = THREE;
  });

  afterAll(() => {
    delete global.THREE;
  });

  it('places a free widget in front of the camera, facing it', () => {
    const camera = fakeCamera([0, 1.6, 0]);
    expect(placeInFrontOf(camera)).toEqual({ position: '0 1.6 -1.5' });

    const turned = fakeCamera([1, 1.6, 2], 90);
    expect(placeInFrontOf(turned)).toEqual({
      position: '-0.5 1.6 2',
      rotation: '0 90 0'
    });
  });

  it('stacks a widget below others already at the same spot', () => {
    const camera = fakeCamera([0, 1.6, 0]);
    const occupied = [
      new THREE.Vector3(0, 1.6, -1.5),
      new THREE.Vector3(0, 1.2, -1.5)
    ];
    expect(placeInFrontOf(camera, { occupied })).toEqual({
      position: '0 0.8 -1.5'
    });
  });

  it('keeps widget attributes and adds position at the scene root', () => {
    const placement = getXRGuiPlacement(button, {
      selectedEntity: null,
      cameraEl: fakeCamera([0, 1.6, 0])
    });
    expect(placement.parent).toBeNull();
    expect(placement.components).toEqual({
      position: '0 1.6 -1.5',
      width: 1,
      value: 'Button'
    });
  });

  it('adds into a selected flex container, or the container of a selected item', () => {
    const flex = fakeEntity('a-sxr-flex-container', {
      attributes: { 'flex-direction': 'row' }
    });
    const item = fakeEntity('a-sxr-label', { parent: flex });
    expect(getFlexTarget(flex)).toBe(flex);
    expect(getFlexTarget(item)).toBe(flex);
    expect(getFlexTarget(fakeEntity('a-box'))).toBeNull();

    const placement = getXRGuiPlacement(button, {
      selectedEntity: item,
      cameraEl: fakeCamera([0, 1.6, 0])
    });
    expect(placement.parent).toBe(flex);
    expect(placement.components.position).toBeUndefined();
  });

  it('adds the cursor to the camera once and adopts the default camera', () => {
    const camera = fakeCamera([0, 1.6, 0], 0, {
      'data-aframe-inspector': 'default-camera'
    });
    const placement = getXRGuiPlacement(cursor, {
      selectedEntity: null,
      cameraEl: camera
    });
    expect(placement.parent).toBe(camera);
    expect(placement.adoptCamera).toBe(true);
    adoptDefaultCamera(camera);
    expect(camera.getAttribute('data-aframe-inspector')).toBeNull();

    const injected = fakeCamera([0, 1.6, 0], 0, { 'aframe-injected': '' });
    expect(
      getXRGuiPlacement(cursor, { selectedEntity: null, cameraEl: injected })
        .adoptCamera
    ).toBe(true);
    adoptDefaultCamera(injected);
    expect(injected.hasAttribute('aframe-injected')).toBe(false);

    camera.cursor = fakeEntity('a-sxr-cursor');
    expect(
      getXRGuiPlacement(cursor, { selectedEntity: null, cameraEl: camera })
    ).toEqual({ existing: camera.cursor });
  });
});
