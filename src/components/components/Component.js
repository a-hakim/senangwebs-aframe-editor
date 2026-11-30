import React from 'react';
import PropTypes from 'prop-types';
import { faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { AwesomeIcon } from '../AwesomeIcon';
import PropertyRow from './PropertyRow';
import Collapsible from '../Collapsible';
import Events, { createEventScope } from '../../lib/Events';
import Swal from 'sweetalert2';
import { record } from '../../lib/history';
import { humanize } from '../../lib/utils';

const isSingleProperty = AFRAME.schema.isSingleProperty;

/**
 * Single component.
 */
export default class Component extends React.Component {
  events = createEventScope();

  componentWillUnmount() {
    this.events.dispose();
  }

  static propTypes = {
    component: PropTypes.any,
    entity: PropTypes.object,
    isCollapsed: PropTypes.bool,
    name: PropTypes.string
  };

  constructor(props) {
    super(props);
    this.state = {
      entity: this.props.entity,
      name: this.props.name
    };
  }

  componentDidMount() {
    this.events.on('entityupdate', (detail) => {
      if (detail.entity !== this.props.entity) {
        return;
      }
      if (detail.component === this.props.name) {
        this.forceUpdate();
      }
    });
  }

  static getDerivedStateFromProps(props, state) {
    if (state.entity !== props.entity) {
      return { entity: props.entity };
    }
    if (state.name !== props.name) {
      return { name: props.name };
    }
    return null;
  }

  removeComponent = (event) => {
    var componentName = this.props.name;
    event.stopPropagation();
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to remove component `' + componentName + '`?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Remove',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        record('Remove component', () => {
          if (!this.props.entity.isConnected) return;
          this.props.entity.removeAttribute(componentName);
          Events.emit('componentremove', {
            entity: this.props.entity,
            component: componentName
          });
        });
      }
    });
  };

  /**
   * Render propert(ies) of the component.
   */
  renderPropertyRows = () => {
    const componentData = this.props.component;

    if (isSingleProperty(componentData.schema)) {
      const componentName = this.props.name;
      const schema = AFRAME.components[componentName.split('__')[0]].schema;
      return (
        <PropertyRow
          key={componentName}
          name={componentName}
          schema={schema}
          data={componentData.data}
          componentname={componentName}
          isSingle={true}
          entity={this.props.entity}
        />
      );
    }

    return Object.keys(componentData.schema)
      .sort()
      .map((propertyName) => (
        <PropertyRow
          key={propertyName}
          name={propertyName}
          schema={componentData.schema[propertyName]}
          data={componentData.data[propertyName]}
          componentname={this.props.name}
          isSingle={false}
          entity={this.props.entity}
        />
      ));
  };

  render() {
    let componentName = this.props.name;
    let subComponentName = '';
    if (componentName.indexOf('__') !== -1) {
      subComponentName = componentName;
      componentName = componentName.substr(0, componentName.indexOf('__'));
    }

    return (
      <Collapsible
        collapsed={this.props.isCollapsed}
        label={this.props.name}
        className="componentCard"
      >
        <div className="componentHeader collapsible-header">
          <span
            className="componentTitle"
            title={subComponentName || componentName}
          >
            <span className="componentName">{humanize(componentName)}</span>
            {subComponentName && (
              <span className="componentInstance">
                {subComponentName.slice(componentName.length + 2)}
              </span>
            )}
          </span>
          <div className="componentHeaderActions">
            {/* <button type="button"
              title="Copy to clipboard"
              className="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                copy(
                  getComponentClipboardRepresentation(
                    this.state.entity,
                    (subComponentName || componentName).toLowerCase()
                  )
                );
              }}
            >
              <AwesomeIcon icon={faClipboard} />
            </button> */}
            <button
              type="button"
              title={'Remove ' + (subComponentName || componentName)}
              aria-label={'Remove ' + (subComponentName || componentName)}
              className="button componentRemove"
              onClick={this.removeComponent}
            >
              <AwesomeIcon icon={faTrashAlt} />
            </button>
          </div>
        </div>
        <div className="collapsible-content">{this.renderPropertyRows()}</div>
      </Collapsible>
    );
  }
}
