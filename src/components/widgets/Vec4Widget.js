import VectorWidget from './VectorWidget';

const AXES = ['x', 'y', 'z', 'w'];

export default function Vec4Widget(props) {
  return <VectorWidget {...props} axes={AXES} />;
}
