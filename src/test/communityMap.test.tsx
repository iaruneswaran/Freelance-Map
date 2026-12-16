import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CommunityMap } from '@/components/map/CommunityMap';
import { SEED_FREELANCERS } from '@/data/freelancers';

vi.mock('maplibre-gl', () => {
  class MockMap {
    private container: HTMLElement;
    private canvasContainer: HTMLDivElement;
    private handlers = new Map<string, Array<(e?: unknown) => void>>();
    private zoomVal = 12.2;

    constructor(opts: { container: HTMLElement; zoom?: number }) {
      this.container = opts.container;
      this.zoomVal = opts.zoom ?? 12.2;
      this.canvasContainer = document.createElement('div');
      this.canvasContainer.className = 'maplibregl-canvas-container';
      this.container.appendChild(this.canvasContainer);
    }

    addControl() {
      return this;
    }

    on(event: string, cb: (e?: unknown) => void) {
      const list = this.handlers.get(event) ?? [];
      list.push(cb);
      this.handlers.set(event, list);
      if (event === 'load' || event === 'style.load') {
        cb();
      }
      return this;
    }

    off() {
      return this;
    }

    getContainer() {
      return this.container;
    }

    getCanvas() {
      return this.canvasContainer;
    }

    getCanvasContainer() {
      return this.canvasContainer;
    }

    getZoom() {
      return this.zoomVal;
    }

    getCenter() {
      return { lng: 77.605, lat: 12.965 };
    }

    getBounds() {
      return {
        getWest: () => 77.48,
        getEast: () => 77.78,
        getSouth: () => 12.88,
        getNorth: () => 13.06,
      };
    }

    project() {
      return { x: 200, y: 200 };
    }

    panBy() {}
    flyTo() {}
    easeTo() {}
    setStyle() {}
    resize() {}
    remove() {
      this.canvasContainer.remove();
    }
  }

  class MockMarker {
    private el: HTMLElement;

    constructor(opts: { element: HTMLElement }) {
      this.el = opts.element;
    }

    setLngLat() {
      return this;
    }

    addTo(map: MockMap) {
      map.getCanvasContainer().appendChild(this.el);
      return this;
    }

    getElement() {
      return this.el;
    }

    remove() {
      this.el.remove();
    }
  }

  class MockAttributionControl {}

  return {
    default: {
      Map: MockMap,
      Marker: MockMarker,
      AttributionControl: MockAttributionControl,
    },
  };
});

describe('CommunityMap Bengaluru profile pins', () => {
  it('renders Bengaluru freelancer avatar pins and opens profile on click', () => {
    const onOpenProfile = vi.fn();

    render(
      <CommunityMap
        freelancers={SEED_FREELANCERS}
        isLoading={false}
        onOpenProfile={onOpenProfile}
      />
    );

    const ishitaPin = screen.getByRole('button', {
      name: /Ishita Sen, Full-Stack & API Engineer in Bengaluru/i,
    });
    expect(ishitaPin).toBeInTheDocument();

    const arjunPin = screen.getByRole('button', {
      name: /Arjun Mehta, Full-Stack Product Engineer in Bengaluru/i,
    });
    expect(arjunPin).toBeInTheDocument();

    fireEvent.click(ishitaPin);
    expect(onOpenProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'fl-ishita-sen',
        city: 'Bengaluru',
      })
    );
  });
});
