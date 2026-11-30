import VectorWidget from './VectorWidget';

const AXES = ['x', 'y', 'z'];

export default function Vec3Widget(props) {
  return <VectorWidget {...props} axes={AXES} />;
}
