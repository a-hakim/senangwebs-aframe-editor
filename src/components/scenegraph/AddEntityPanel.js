import PropTypes from 'prop-types';
import PrimitiveIcon from '../icons/Primitives';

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

export default function AddEntityPanel({ id, labelledBy, onSelectPrimitive }) {
  return (
    <div
      id={id}
      className="add-entity-panel"
      role="tabpanel"
      aria-labelledby={labelledBy}
    >
      <div className="primitive-grid">
        {PRIMITIVES.map((primitive) => (
          <button
            type="button"
            key={primitive.type}
            className="primitive-button"
            onClick={() => onSelectPrimitive(primitive.type)}
            title={`Add ${primitive.label}`}
          >
            {typeof primitive.icon === 'string' ? (
              <div
                className="primitive-icon"
                dangerouslySetInnerHTML={{ __html: primitive.icon }}
              />
            ) : (
              primitive.icon
            )}
            <span>{primitive.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

AddEntityPanel.propTypes = {
  id: PropTypes.string,
  labelledBy: PropTypes.string,
  onSelectPrimitive: PropTypes.func.isRequired
};
