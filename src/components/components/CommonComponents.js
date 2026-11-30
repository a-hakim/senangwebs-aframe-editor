import React from 'react';
import PropTypes from 'prop-types';
import { InputWidget } from '../widgets';
import DEFAULT_COMPONENTS from './DefaultComponents';
import PropertyRow from './PropertyRow';
import Collapsible from '../Collapsible';
import Mixins from './Mixins';
import { updateEntity } from '../../lib/entity';
import EntityRepresentation from '../EntityRepresentation';
import Events, { createEventScope } from '../../lib/Events';
import { saveBlob } from '../../lib/utils';
import { record } from '../../lib/history';

// @todo Take this out and use updateEntity?
function changeId(componentName, value) {
  return record('Change entity ID', () => {
    var entity = AFRAME.INSPECTOR.selectedEntity;
    if (entity.id !== value) {
      entity.id = value;
      Events.emit('entityidchange', entity);
    }
  });
}

export default class CommonComponents extends React.Component {
  events = createEventScope();

  componentWillUnmount() {
    this.events.dispose();
  }

  static propTypes = {
    entity: PropTypes.object
  };

  componentDidMount() {
    this.events.on('entityidchange', () => this.forceUpdate());
    this.events.on('entityupdate', (detail) => {
      if (detail.entity !== this.props.entity) {
        return;
      }
      if (
        DEFAULT_COMPONENTS.indexOf(detail.component) !== -1 ||
        detail.component === 'mixin'
      ) {
        this.forceUpdate();
      }
    });
  }

  renderCommonAttributes(names) {
    const entity = this.props.entity;
    return names.map((componentName) => {
      const schema = AFRAME.components[componentName].schema;
      var data = entity.object3D[componentName];
      if (componentName === 'rotation') {
        data = {
          x: THREE.MathUtils.radToDeg(entity.object3D.rotation.x),
          y: THREE.MathUtils.radToDeg(entity.object3D.rotation.y),
          z: THREE.MathUtils.radToDeg(entity.object3D.rotation.z)
        };
      }
      return (
        <PropertyRow
          onChange={updateEntity}
          key={componentName}
          name={componentName}
          showHelp={true}
          schema={schema}
          data={data}
          isSingle={true}
          componentname={componentName}
          entity={entity}
        />
      );
    });
  }

  exportToGLTF() {
    const entity = this.props.entity;
    AFRAME.INSPECTOR.exporters.gltf.parse(
      entity.object3D,
      function (buffer) {
        const blob = new Blob([buffer], { type: 'application/octet-stream' });
        saveBlob(blob, (entity.id || 'entity') + '.glb');
      },
      function (error) {
        console.error(error);
      },
      { binary: true }
    );
  }

  render() {
    const entity = this.props.entity;
    if (!entity) {
      return <div />;
    }
    const className = (entity.getAttribute('class') || '').trim();

    return (
      <Collapsible id="componentEntityHeader" className="commonComponents">
        <div className="collapsible-header sidebar-header">
          <EntityRepresentation entity={entity} />
        </div>
        <div className="collapsible-content">
          <p className="propertyGroupTitle">Identity</p>
          <div className="propertyRow">
            <label htmlFor="entity-id" className="text">
              ID
            </label>
            <div className="propertyControl">
              <InputWidget
                id="entity-id"
                label="Entity ID"
                onChange={changeId}
                entity={entity}
                name="id"
                value={entity.id}
              />
            </div>
          </div>
          <div className="propertyRow">
            <span className="text">Class</span>
            <div className="propertyControl">
              {className ? (
                <span className="propertyValue" title={className}>
                  {className}
                </span>
              ) : (
                <span className="propertyValue empty">None</span>
              )}
            </div>
          </div>
          <p className="propertyGroupTitle">Transform</p>
          {this.renderCommonAttributes(['position', 'rotation', 'scale'])}
          <p className="propertyGroupTitle">Settings</p>
          {this.renderCommonAttributes(['visible'])}
          <Mixins entity={entity} />
        </div>
      </Collapsible>
    );
  }
}
