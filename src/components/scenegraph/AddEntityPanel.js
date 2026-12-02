import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import PrimitiveIcon from '../icons/Primitives';
import XRGuiIcon from '../icons/XRGui';

export const PRIMITIVES = [
  { type: 'a-box', label: 'Box', icon: PrimitiveIcon.BOX },
  { type: 'a-sphere', label: 'Sphere', icon: PrimitiveIcon.SPHERE },
  { type: 'a-cylinder', label: 'Cylinder', icon: PrimitiveIcon.CYLINDER },
  { type: 'a-cone', label: 'Cone', icon: PrimitiveIcon.CONE },
  { type: 'a-torus', label: 'Torus', icon: PrimitiveIcon.TORUS },
  { type: 'a-plane', label: 'Plane', icon: PrimitiveIcon.PLANE },
  { type: 'a-image', label: 'Image', icon: PrimitiveIcon.IMAGE },
  { type: 'a-text', label: 'Text', icon: PrimitiveIcon.TEXT },
  { type: 'a-light', label: 'Light', icon: PrimitiveIcon.LIGHT },
  { type: 'a-entity', label: 'Empty', icon: PrimitiveIcon.EMPTY }
];

// Flex containers draw no panel by default (opacity 0); give them a dark,
// half-transparent backdrop so the group reads as one panel.
const FLEX_PANEL = { 'panel-color': '#000000', opacity: 0.5 };

// SenangStart XR GUI primitives (https://bookklik-technologies.github.io/senangstart-xr/).
// `components` are the initial attributes so a new widget is visible and labelled.
export const XR_GUI = [
  {
    type: 'a-sxr-button',
    label: 'Button',
    icon: XRGuiIcon.BUTTON,
    components: { width: 1, height: 0.3, value: 'Button' }
  },
  {
    type: 'a-sxr-icon-button',
    label: 'Icon Button',
    icon: XRGuiIcon.ICON_BUTTON,
    components: { width: 0.3, height: 0.3, icon: 'check' }
  },
  {
    type: 'a-sxr-icon-label-button',
    label: 'Icon Label Button',
    icon: XRGuiIcon.ICON_LABEL_BUTTON,
    components: { width: 1.2, height: 0.3, icon: 'check', value: 'Button' }
  },
  {
    type: 'a-sxr-label',
    label: 'Label',
    icon: XRGuiIcon.LABEL,
    components: { width: 1, height: 0.2, value: 'Label' }
  },
  {
    type: 'a-sxr-input',
    label: 'Input',
    icon: XRGuiIcon.INPUT,
    components: { width: 1.5, height: 0.3, value: '' }
  },
  {
    type: 'a-sxr-toggle',
    label: 'Toggle',
    icon: XRGuiIcon.TOGGLE,
    components: { width: 1.2, height: 0.3, value: 'Toggle' }
  },
  {
    type: 'a-sxr-radio',
    label: 'Radio',
    icon: XRGuiIcon.RADIO,
    components: { width: 1.2, height: 0.3, value: 'Radio' }
  },
  {
    type: 'a-sxr-checkbox',
    label: 'Checkbox',
    icon: XRGuiIcon.CHECKBOX,
    components: { width: 1.2, height: 0.3, value: 'Checkbox' }
  },
  {
    type: 'a-sxr-slider',
    label: 'Slider',
    icon: XRGuiIcon.SLIDER,
    components: { width: 1.5, height: 0.3, percent: 0.5 }
  },
  {
    type: 'a-sxr-vertical-slider',
    label: 'Vertical Slider',
    icon: XRGuiIcon.VERTICAL_SLIDER,
    components: { width: 0.3, height: 1.5, percent: 0.5 }
  },
  {
    type: 'a-sxr-progress-bar',
    label: 'Progress Bar',
    icon: XRGuiIcon.PROGRESS_BAR,
    components: { width: 1.5, height: 0.1, percent: 0.5 }
  },
  {
    type: 'a-sxr-circle-loader',
    label: 'Circle Loader',
    icon: XRGuiIcon.CIRCLE_LOADER,
    components: { width: 0.5, height: 0.5 }
  },
  {
    type: 'a-sxr-circle-timer',
    label: 'Circle Timer',
    icon: XRGuiIcon.CIRCLE_TIMER,
    components: { width: 0.5, height: 0.5 }
  },
  {
    id: 'flex-column',
    type: 'a-sxr-flex-container',
    label: 'Vertical Flex',
    icon: XRGuiIcon.FLEX_COLUMN,
    components: {
      width: 1.5,
      height: 2,
      'flex-direction': 'column',
      'justify-content': 'center',
      'align-items': 'center',
      ...FLEX_PANEL
    }
  },
  {
    id: 'flex-row',
    type: 'a-sxr-flex-container',
    label: 'Horizontal Flex',
    icon: XRGuiIcon.FLEX_ROW,
    components: {
      width: 2,
      height: 1.5,
      'flex-direction': 'row',
      'justify-content': 'center',
      'align-items': 'center',
      ...FLEX_PANEL
    }
  },
  {
    type: 'a-sxr-cursor',
    label: 'Cursor',
    icon: XRGuiIcon.CURSOR,
    components: {}
  }
];

// Editor accent for XR GUI widgets, replacing SenangStart's blue defaults
// (SXR.colors.primary #2563EB / secondary #0EA5E9). Written as attributes on
// each new element so the colors persist in saved and exported scenes.
export const XR_ACCENT = '#00FF99';
export const XR_ACCENT_HOVER = '#00CC7A';

// Accent-related attributes each primitive maps (from its registerPrimitive).
const ACTIVE_HOVER = {
  'active-color': XR_ACCENT,
  'hover-color': XR_ACCENT_HOVER
};
const XR_ACCENT_ATTRIBUTES = {
  'a-sxr-button': { ...ACTIVE_HOVER, 'focus-color': XR_ACCENT_HOVER },
  'a-sxr-icon-button': ACTIVE_HOVER,
  'a-sxr-icon-label-button': ACTIVE_HOVER,
  'a-sxr-input': { 'border-hover-color': XR_ACCENT_HOVER },
  'a-sxr-toggle': ACTIVE_HOVER,
  'a-sxr-radio': ACTIVE_HOVER,
  'a-sxr-checkbox': ACTIVE_HOVER,
  'a-sxr-slider': ACTIVE_HOVER,
  'a-sxr-vertical-slider': ACTIVE_HOVER,
  'a-sxr-progress-bar': { 'active-color': XR_ACCENT },
  'a-sxr-circle-loader': { 'active-color': XR_ACCENT },
  'a-sxr-circle-timer': { 'active-color': XR_ACCENT },
  'a-sxr-flex-container': ACTIVE_HOVER,
  'a-sxr-cursor': ACTIVE_HOVER
};

export const ENTITY_CATEGORIES = [
  { id: 'primitives', label: 'Primitives', items: PRIMITIVES },
  {
    id: 'xr-gui',
    label: 'XR GUI',
    items: XR_GUI.map((item) => ({
      ...item,
      library: 'senangstart-xr',
      components: { ...XR_ACCENT_ATTRIBUTES[item.type], ...item.components }
    }))
  }
];

export default function AddEntityPanel({ id, labelledBy, onSelectPrimitive }) {
  const [collapsed, setCollapsed] = useState(() => new Set());
  // Key of the item being added while its library loads, to show progress
  // and ignore repeat clicks that would add duplicates.
  const [pending, setPending] = useState(null);
  // Clicks can arrive before the re-render that would show `pending`.
  const pendingRef = useRef(null);
  const toggleCategory = (categoryId) =>
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });

  const select = async (primitive, key) => {
    if (pendingRef.current) return;
    pendingRef.current = key;
    setPending(key);
    try {
      await onSelectPrimitive(primitive);
    } finally {
      pendingRef.current = null;
      setPending(null);
    }
  };

  return (
    <div
      id={id}
      className={clsx('add-entity-panel', { busy: pending })}
      role="tabpanel"
      aria-labelledby={labelledBy}
      aria-busy={Boolean(pending)}
    >
      {ENTITY_CATEGORIES.map((category) => {
        const isCollapsed = collapsed.has(category.id);
        const contentId = `add-entity-category-${category.id}`;
        return (
          <section
            key={category.id}
            className={clsx('add-entity-category', {
              collapsed: isCollapsed
            })}
          >
            <button
              type="button"
              className="add-entity-category-header"
              aria-expanded={!isCollapsed}
              aria-controls={contentId}
              onClick={() => toggleCategory(category.id)}
            >
              <span className="add-entity-category-title">
                {category.label}
              </span>
              <span className="add-entity-category-caret" aria-hidden="true" />
            </button>
            <div id={contentId} className="primitive-grid" hidden={isCollapsed}>
              {category.items.map((primitive) => {
                const key = `${category.id}:${primitive.id || primitive.type}`;
                const isPending = pending === key;
                return (
                  <button
                    type="button"
                    key={key}
                    className={clsx('primitive-button', {
                      loading: isPending
                    })}
                    onClick={() => select(primitive, key)}
                    aria-busy={isPending}
                    aria-disabled={Boolean(pending)}
                    title={`Add ${primitive.label} (<${primitive.type}>)`}
                  >
                    {typeof primitive.icon === 'string' ? (
                      <div
                        className="primitive-icon"
                        dangerouslySetInnerHTML={{ __html: primitive.icon }}
                      />
                    ) : (
                      primitive.icon
                    )}
                    <span className="primitive-label">{primitive.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

AddEntityPanel.propTypes = {
  id: PropTypes.string,
  labelledBy: PropTypes.string,
  onSelectPrimitive: PropTypes.func.isRequired
};
