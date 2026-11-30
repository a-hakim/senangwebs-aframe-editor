import React from 'react';
import PropTypes from 'prop-types';
import NumberWidget from './NumberWidget';

export default class VectorWidget extends React.Component {
  static propTypes = {
    axes: PropTypes.arrayOf(PropTypes.string).isRequired,
    id: PropTypes.string,
    label: PropTypes.string,
    componentname: PropTypes.string,
    entity: PropTypes.object,
    onChange: PropTypes.func,
    value: PropTypes.object.isRequired
  };

  onChange = (name, value) => {
    const vector = {};
    this.props.axes.forEach((axis) => {
      vector[axis] = axis === name ? value : this.props.value[axis];
    });
    this.props.onChange?.(name, vector);
  };

  render() {
    const { axes } = this.props;
    return (
      <div
        role="group"
        aria-label={this.props.label}
        className={'vec' + axes.length}
      >
        {axes.map((axis) => (
          <span key={axis} className={'vec-field axis-' + axis}>
            <span className="vec-axis" aria-hidden="true">
              {axis.toUpperCase()}
            </span>
            <NumberWidget
              id={this.props.id + '-' + axis}
              label={this.props.label + ' ' + axis.toUpperCase()}
              name={axis}
              value={this.props.value[axis]}
              onChange={this.onChange}
            />
          </span>
        ))}
      </div>
    );
  }
}
