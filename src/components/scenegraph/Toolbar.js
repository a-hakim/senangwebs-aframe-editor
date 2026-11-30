import React from 'react';
import PropTypes from 'prop-types';
import {
  faPlus,
  faPause,
  faPlay,
  faCube
} from '@fortawesome/free-solid-svg-icons';
import { AwesomeIcon } from '../AwesomeIcon';
import { createEventScope } from '../../lib/Events';

export const TABS = [
  { id: 'add', label: 'Add Entity', title: 'Add a new entity', icon: faPlus },
  {
    id: 'hierarchy',
    label: 'Hierarchy',
    title: 'Scene hierarchy',
    icon: faCube
  }
];

export const tabId = (tab) => `scenegraph-tab-${tab}`;
export const panelId = (tab) => `scenegraph-panel-${tab}`;

export default class Toolbar extends React.Component {
  static propTypes = {
    activeTab: PropTypes.oneOf(TABS.map((tab) => tab.id)).isRequired,
    onTabChange: PropTypes.func.isRequired
  };

  state = { isPlaying: false };
  events = createEventScope();
  tabRefs = {};

  componentDidMount() {
    this.events.on('inspectortoggle', () =>
      this.setState({ isPlaying: false })
    );
    this.events.on('scenereload', () => this.setState({ isPlaying: false }));
  }

  componentWillUnmount() {
    this.events.dispose();
  }

  toggleScenePlaying = () => {
    const scene = AFRAME.INSPECTOR.sceneEl;
    if (this.state.isPlaying) {
      scene.pause();
      scene.isPlaying = true;
      AFRAME.INSPECTOR.cursor.play();
    } else {
      scene.isPlaying = false;
      scene.play();
    }
    this.setState((state) => ({ isPlaying: !state.isPlaying }));
  };

  onTabKeyDown = (event) => {
    const index = TABS.findIndex((tab) => tab.id === this.props.activeTab);
    let next;
    switch (event.key) {
      case 'ArrowLeft':
        next = (index - 1 + TABS.length) % TABS.length;
        break;
      case 'ArrowRight':
        next = (index + 1) % TABS.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = TABS.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.props.onTabChange(TABS[next].id);
    this.tabRefs[TABS[next].id]?.focus();
  };

  render() {
    return (
      <div id="toolbar">
        <div className="toolbarActions">
          <div
            className="toolbarTabs"
            role="tablist"
            aria-label="Scene panel"
            onKeyDown={this.onTabKeyDown}
          >
            {TABS.map((tab) => {
              const selected = tab.id === this.props.activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(node) => (this.tabRefs[tab.id] = node)}
                  type="button"
                  role="tab"
                  id={tabId(tab.id)}
                  aria-selected={selected}
                  aria-controls={panelId(tab.id)}
                  tabIndex={selected ? 0 : -1}
                  className={'button tab' + (selected ? ' active' : '')}
                  title={tab.title}
                  onClick={() => this.props.onTabChange(tab.id)}
                >
                  <AwesomeIcon icon={tab.icon} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            id="playPauseScene"
            className="button"
            onClick={this.toggleScenePlaying}
            aria-pressed={this.state.isPlaying}
            title={this.state.isPlaying ? 'Pause scene' : 'Play scene'}
          >
            <AwesomeIcon icon={this.state.isPlaying ? faPause : faPlay} />
            <span>{this.state.isPlaying ? 'Pause Scene' : 'Play Scene'}</span>
          </button>
        </div>
      </div>
    );
  }
}
