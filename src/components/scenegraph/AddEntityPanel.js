import { useState } from 'react';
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
      'align-items': 'center'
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
      'align-items': 'center'
    }
  },
  {
    type: 'a-sxr-cursor',
    label: 'Cursor',
    icon: XRGuiIcon.CURSOR,
    components: {}
  }
];

export const ENTITY_CATEGORIES = [
  { id: 'primitives', label: 'Primitives', items: PRIMITIVES },
  {
    id: 'xr-gui',
    label: 'XR GUI',
    items: XR_GUI.map((item) => ({ ...item, library: 'senangstart-xr' }))
  }
];

export default function AddEntityPanel({ id, labelledBy, onSelectPrimitive }) {
  const [collapsed, setCollapsed] = useState(() => new Set());
  const toggleCategory = (categoryId) =>
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });

  return (
    <div
      id={id}
      className="add-entity-panel"
      role="tabpanel"
      aria-labelledby={labelledBy}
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
              {category.items.map((primitive) => (
                <button
                  type="button"
                  key={primitive.id || primitive.type}
                  className="primitive-button"
                  onClick={() => onSelectPrimitive(primitive)}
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
              ))}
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
