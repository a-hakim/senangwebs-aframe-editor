import React from 'react';
import PropTypes from 'prop-types';
import { createEventScope } from '../../lib/Events';
import Modal from './Modal';
import { insertNewAsset } from '../../lib/assetsUtils';

const validId = (id) => /^[A-Za-z][\w-]*$/.test(id);
function filename(src) {
  try {
    return decodeURIComponent(
      new URL(src, document.baseURI).pathname.split('/').pop()
    );
  } catch (error) {
    return '';
  }
}
function assetName(src) {
  return (
    filename(src)
      .replace(/\.[^.]*$/, '')
      .replace(/[^\w-]/g, '-')
      .replace(/^[^A-Za-z]+/, '') || 'texture'
  );
}
const emptyPreview = () => ({
  src: '',
  name: '',
  width: 0,
  height: 0,
  loaded: false
});

const TABS = [
  {
    id: 'scene',
    label: 'In this scene',
    hint: 'Textures already used in this scene. Click one to apply it.'
  },
  {
    id: 'library',
    label: 'Library',
    hint: 'Free sample textures. Pick one to preview it, then apply it.'
  },
  {
    id: 'url',
    label: 'From URL',
    hint: 'Paste a link to a JPG, PNG or WebP image. The host must allow cross-origin access.'
  }
];

function ImageItem({ image, onClick, isSelected, badge }) {
  const src = image.thumbnail || image.src;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${image.name}${badge ? ` (${badge})` : ''}`}
      aria-pressed={!!isSelected}
      className={`tx-item${isSelected ? ' selected' : ''}`}
      title={image.name}
    >
      <span className="tx-thumb">
        {src ? (
          <img loading="lazy" decoding="async" src={src} alt="" />
        ) : (
          <span className="tx-thumb-empty">No preview</span>
        )}
        {badge && <span className="tx-badge">{badge}</span>}
      </span>
      <span className="tx-item-name">{image.name}</span>
      {image.width > 0 && (
        <span className="tx-item-meta">
          {image.width} × {image.height}
        </span>
      )}
    </button>
  );
}
ImageItem.propTypes = {
  image: PropTypes.object.isRequired,
  onClick: PropTypes.func.isRequired,
  isSelected: PropTypes.bool,
  badge: PropTypes.string
};

export default class ModalTextures extends React.Component {
  static propTypes = {
    isOpen: PropTypes.bool,
    onClose: PropTypes.func,
    selectedTexture: PropTypes.string
  };

  state = {
    tab: 'scene',
    filterText: '',
    assetsImages: [],
    registryImages: [],
    newUrl: '',
    previewSource: '',
    isLoading: false,
    isPreviewLoading: false,
    isGalleryLoading: false,
    error: '',
    registryError: '',
    assetError: '',
    preview: emptyPreview()
  };

  imageName = React.createRef();
  tabRefs = {};
  events = createEventScope();
  previewVersion = 0;
  assetWatchers = [];

  componentDidMount() {
    this.mounted = true;
    this.events.on('assetsimagesload', this.generateFromRegistry);
    this.events.on('assetsimagesloading', () =>
      this.setState({ isGalleryLoading: true, registryError: '' })
    );
    this.events.on('assetsimageserror', (registryError) =>
      this.setState({ isGalleryLoading: false, registryError })
    );
    if (this.props.isOpen) this.onOpen();
  }

  componentDidUpdate(prevProps) {
    if (this.props.isOpen && !prevProps.isOpen) this.onOpen();
    if (!this.props.isOpen && prevProps.isOpen) {
      this.cancelPreview?.();
      this.clearAssetWatchers();
    }
  }

  componentWillUnmount() {
    this.mounted = false;
    this.cancelPreview?.();
    this.clearAssetWatchers();
    this.events.dispose();
  }

  onOpen = () => {
    const hasSceneTextures =
      !!AFRAME.INSPECTOR.sceneEl.querySelector('a-assets img');
    this.generateFromAssets();
    this.setTab(hasSceneTextures ? 'scene' : 'library');
  };

  clearAssetWatchers = () => {
    this.assetWatchers.splice(0).forEach((remove) => remove());
    clearTimeout(this.assetTimer);
  };

  generateFromAssets = () => {
    this.clearAssetWatchers();
    const assets = [
      ...AFRAME.INSPECTOR.sceneEl.querySelectorAll('a-assets img')
    ];
    const ready = assets.filter(
      (asset) => asset.complete && asset.naturalWidth > 0 && asset.id
    );
    const pending = assets.filter((asset) => !asset.complete);
    const broken = assets.some(
      (asset) => asset.complete && !asset.naturalWidth
    );
    this.setState({
      assetsImages: ready
        .map((asset) => ({
          id: asset.id,
          src: asset.src,
          name: asset.id,
          width: asset.naturalWidth,
          height: asset.naturalHeight,
          type: 'asset',
          value: '#' + asset.id
        }))
        .sort((a, b) => a.id.localeCompare(b.id)),
      assetError: broken
        ? 'Some scene images could not be loaded. Check their URLs.'
        : ''
    });
    pending.forEach((asset) => {
      asset.addEventListener('load', this.generateFromAssets);
      asset.addEventListener('error', this.generateFromAssets);
      this.assetWatchers.push(() => {
        asset.removeEventListener('load', this.generateFromAssets);
        asset.removeEventListener('error', this.generateFromAssets);
      });
    });
    if (pending.length) {
      this.assetTimer = setTimeout(() => {
        if (this.mounted && this.props.isOpen) {
          this.setState({
            assetError:
              'Some scene images are taking too long to load. Check their URLs.'
          });
        }
      }, 15000);
    }
  };

  generateFromRegistry = () => {
    this.setState({
      registryImages: AFRAME.INSPECTOR.assetsLoader.images.map((image) => ({
        id: image.id,
        src: image.fullPath,
        thumbnail: image.fullThumbPath,
        name: image.id,
        width: image.width,
        height: image.height,
        tags: image.tags || [],
        type: 'registry'
      })),
      isGalleryLoading: false,
      registryError: ''
    });
  };

  ensureRegistry = (retry) => {
    const loader = AFRAME.INSPECTOR.assetsLoader;
    if (loader.hasLoaded && !retry) this.generateFromRegistry();
    else if (!loader.isLoading) loader.load();
    else this.setState({ isGalleryLoading: true });
  };

  setTab = (tab) => {
    this.cancelPreview?.();
    this.setState({
      tab,
      previewSource: '',
      preview: emptyPreview(),
      isPreviewLoading: false,
      isLoading: false,
      error: ''
    });
    if (tab === 'library') this.ensureRegistry();
  };

  onTabKeyDown = (event) => {
    const index = TABS.findIndex((tab) => tab.id === this.state.tab);
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length].id;
    this.setTab(next);
    this.tabRefs[next]?.focus();
  };

  loadPreview = (src, suggestedName) => {
    this.cancelPreview?.();
    const version = ++this.previewVersion;
    const image = new Image();
    let timer;
    const clear = () => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
    };
    this.cancelPreview = () => {
      this.previewVersion++;
      clear();
    };
    this.setState({
      previewSource: src,
      preview: emptyPreview(),
      isPreviewLoading: true,
      error: ''
    });
    const fail = () => {
      clear();
      if (
        this.mounted &&
        this.props.isOpen &&
        version === this.previewVersion
      ) {
        this.setState({
          isPreviewLoading: false,
          error:
            'This image could not be loaded. Check the link, and make sure the site allows other pages to use its images.'
        });
      }
    };
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      clear();
      if (
        !this.mounted ||
        !this.props.isOpen ||
        version !== this.previewVersion
      ) {
        return;
      }
      this.setState({
        isPreviewLoading: false,
        preview: {
          src: image.src,
          name: suggestedName || assetName(src),
          width: image.naturalWidth,
          height: image.naturalHeight,
          loaded: true
        }
      });
    };
    image.onerror = fail;
    timer = setTimeout(fail, 15000);
    image.src = src;
  };

  loadImageFromUrl = () => {
    const src = this.state.newUrl.trim();
    if (src) this.loadPreview(src);
  };

  existingAsset = () => {
    const { preview } = this.state;
    if (!preview.loaded) return null;
    return this.state.assetsImages.find((asset) => asset.src === preview.src);
  };

  nameProblem = () => {
    const { preview } = this.state;
    if (!preview.loaded || this.existingAsset()) return '';
    if (!preview.name) return 'Give the texture a name.';
    if (!validId(preview.name)) {
      return 'Start with a letter; use only letters, numbers, - and _.';
    }
    if (document.getElementById(preview.name)) {
      return 'This name is already used in the scene. Pick another.';
    }
    return '';
  };

  canApply = () =>
    this.state.preview.loaded &&
    !this.state.isLoading &&
    !this.state.isPreviewLoading &&
    !this.nameProblem();

  applyPreview = () => {
    if (!this.canApply()) return;
    const existing = this.existingAsset();
    if (existing) {
      this.props.onClose?.(existing);
      return;
    }
    const { preview } = this.state;
    this.setState({ isLoading: true, error: '' });
    insertNewAsset(
      'img',
      preview.name,
      preview.src,
      true,
      () => {
        if (!this.mounted || !this.props.isOpen) return;
        this.setState({ isLoading: false, preview: emptyPreview() });
        this.props.onClose?.({
          id: preview.name,
          name: preview.name,
          src: preview.src,
          type: 'asset',
          value: '#' + preview.name
        });
      },
      (error) => {
        if (this.mounted && this.props.isOpen) {
          this.setState({ isLoading: false, error: error.message });
        }
      }
    );
  };

  removeTexture = () => {
    this.props.onClose?.({ type: 'asset', value: '' });
  };

  renderSceneTab() {
    const { assetsImages, assetError } = this.state;
    return (
      <>
        {assetError && (
          <p role="alert" className="form-error">
            {assetError}
          </p>
        )}
        {assetsImages.length ? (
          <div className="tx-grid">
            {assetsImages.map((image) => {
              const inUse = this.props.selectedTexture === image.value;
              return (
                <ImageItem
                  key={image.id}
                  image={image}
                  isSelected={inUse}
                  badge={inUse ? 'In use' : undefined}
                  onClick={() => this.props.onClose?.(image)}
                />
              );
            })}
          </div>
        ) : (
          <div className="tx-empty">
            <p>This scene has no textures yet.</p>
            <div className="tx-empty-actions">
              <button type="button" onClick={() => this.setTab('library')}>
                Browse the library
              </button>
              <button type="button" onClick={() => this.setTab('url')}>
                Use an image URL
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  renderLibraryTab() {
    const { filterText, isGalleryLoading, registryError, previewSource } =
      this.state;
    const filter = filterText.trim().toLowerCase();
    const images = this.state.registryImages.filter((image) =>
      [image.id, ...image.tags].some((text) =>
        String(text).toLowerCase().includes(filter)
      )
    );
    return (
      <>
        <input
          className="tx-input"
          type="search"
          aria-label="Search the texture library"
          placeholder="Search textures, e.g. wood, brick, sky..."
          value={filterText}
          onChange={(event) =>
            this.setState({ filterText: event.target.value })
          }
        />
        {registryError && (
          <div role="alert" className="tx-inline-error">
            <span className="form-error">{registryError}</span>
            <button type="button" onClick={() => this.ensureRegistry(true)}>
              Retry
            </button>
          </div>
        )}
        <div className="tx-grid" aria-busy={isGalleryLoading}>
          {isGalleryLoading ? (
            <p role="status" className="tx-muted">
              Loading the texture library...
            </p>
          ) : (
            images.map((image) => (
              <ImageItem
                key={image.src}
                image={image}
                isSelected={previewSource === image.src}
                onClick={() =>
                  this.loadPreview(image.src, assetName(image.src))
                }
              />
            ))
          )}
          {!isGalleryLoading && !registryError && !images.length && (
            <p className="tx-muted">No textures match “{filterText}”.</p>
          )}
        </div>
      </>
    );
  }

  renderUrlTab() {
    const { newUrl, isPreviewLoading, isLoading } = this.state;
    return (
      <form
        className="tx-url"
        onSubmit={(event) => {
          event.preventDefault();
          this.loadImageFromUrl();
        }}
      >
        <label htmlFor="texture-url">Image URL</label>
        <div className="tx-url-row">
          <input
            id="texture-url"
            className="tx-input"
            type="url"
            placeholder="https://example.com/texture.jpg"
            value={newUrl}
            onChange={(event) => {
              this.cancelPreview?.();
              this.setState({
                newUrl: event.target.value,
                previewSource: '',
                preview: emptyPreview(),
                isPreviewLoading: false,
                error: ''
              });
            }}
          />
          <button
            type="submit"
            disabled={!newUrl.trim() || isPreviewLoading || isLoading}
          >
            Preview
          </button>
        </div>
      </form>
    );
  }

  renderDetails() {
    const { tab, preview, isPreviewLoading, isLoading, error } = this.state;
    const existing = this.existingAsset();
    const problem = this.nameProblem();
    let body;
    if (isPreviewLoading) {
      body = (
        <p role="status" className="tx-muted">
          Loading preview...
        </p>
      );
    } else if (preview.loaded) {
      body = (
        <>
          <img
            className="tx-preview-image"
            src={preview.src}
            alt="Selected texture preview"
          />
          <p className="tx-muted">
            {preview.width} × {preview.height} px
          </p>
          {existing ? (
            <p className="tx-note">
              Already in this scene as <code>#{existing.id}</code>. It will be
              reused.
            </p>
          ) : (
            <>
              <label htmlFor="texture-name">Name in scene</label>
              <input
                id="texture-name"
                className="tx-input"
                ref={this.imageName}
                type="text"
                value={preview.name}
                aria-invalid={!!problem}
                aria-describedby="texture-name-help"
                onChange={(event) =>
                  this.setState({
                    preview: { ...preview, name: event.target.value }
                  })
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    this.applyPreview();
                  }
                }}
              />
              <p
                id="texture-name-help"
                className={problem ? 'form-error' : 'tx-muted'}
              >
                {problem || `Saved as #${preview.name} so you can reuse it.`}
              </p>
            </>
          )}
        </>
      );
    } else if (!error) {
      body = (
        <p className="tx-muted tx-details-empty">
          {tab === 'url'
            ? 'Enter an image URL and choose Preview.'
            : 'Choose a texture to preview it here.'}
        </p>
      );
    }
    return (
      <aside
        className="tx-details"
        aria-label="Selected texture"
        aria-busy={isPreviewLoading || isLoading}
      >
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        {body}
        <button
          type="button"
          className="tx-primary"
          disabled={!this.canApply()}
          onClick={this.applyPreview}
        >
          {isLoading ? 'Applying...' : 'Apply texture'}
        </button>
      </aside>
    );
  }

  render() {
    if (!this.props.isOpen) return null;
    const { tab, assetsImages } = this.state;
    const activeTab = TABS.find((item) => item.id === tab);
    return (
      <Modal
        id="textureModal"
        title="Choose a texture"
        isOpen={this.props.isOpen}
        onClose={() => this.props.onClose?.()}
        closeOnClickOutside={false}
      >
        <div
          className="tx-tabs"
          role="tablist"
          aria-label="Texture source"
          onKeyDown={this.onTabKeyDown}
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              ref={(node) => (this.tabRefs[item.id] = node)}
              type="button"
              role="tab"
              id={`texture-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls="texture-tabpanel"
              tabIndex={tab === item.id ? 0 : -1}
              className={tab === item.id ? 'active' : ''}
              onClick={() => this.setTab(item.id)}
            >
              {item.label}
              {item.id === 'scene' && (
                <span className="tx-count">{assetsImages.length}</span>
              )}
            </button>
          ))}
        </div>
        <p className="tx-hint">{activeTab.hint}</p>
        <div
          id="texture-tabpanel"
          role="tabpanel"
          aria-labelledby={`texture-tab-${tab}`}
          className={`tx-body${tab === 'scene' ? '' : ' with-details'}`}
        >
          <div className="tx-main">
            {tab === 'scene' && this.renderSceneTab()}
            {tab === 'library' && this.renderLibraryTab()}
            {tab === 'url' && this.renderUrlTab()}
          </div>
          {tab !== 'scene' && this.renderDetails()}
        </div>
        <div className="tx-footer">
          {this.props.selectedTexture ? (
            <button
              type="button"
              className="tx-secondary tx-danger"
              onClick={this.removeTexture}
            >
              Remove current texture
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            className="tx-secondary"
            onClick={() => this.props.onClose?.()}
          >
            Cancel
          </button>
        </div>
      </Modal>
    );
  }
}
