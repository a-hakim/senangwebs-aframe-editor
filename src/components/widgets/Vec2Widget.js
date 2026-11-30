import VectorWidget from './VectorWidget';

const AXES = ['x', 'y'];

export default function Vec2Widget(props) {
  return <VectorWidget {...props} axes={AXES} />;
}
