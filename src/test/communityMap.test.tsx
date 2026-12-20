import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CommunityMap } from '@/components/map/CommunityMap';
import { SEED_FREELANCERS } from '@/data/freelancers';

const mockMapOptions: Array<Record<string, unknown>> = [];
const mockEaseTo = vi.fn();

vi.mock('maplibre-gl', () => {
  class MockMap {
    private container: HTMLElement;
    private canvasContainer: HTMLDivElement;
    private handlers = new Map<string, Array<(e?: unknown) => void>>();
    private zoomVal = 12.2;

    constructor(opts: { container: HTMLElement; zoom?: number } & Record<string, unknown>) {
      mockMapOptions.push(opts);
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

    unproject() {
      return { lng: 77.605, lat: 12.965 };
    }

    panBy() {}
    flyTo() {}
    easeTo(opts: { zoom?: number }) {
      mockEaseTo(opts);
      if (typeof opts.zoom === 'number') {
        this.zoomVal = opts.zoom;
      }
    }
    zoomIn() {}
    zoomOut() {}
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

    const divyaPin = screen.getByRole('button', {
      name: /Divya Iyer, Backend & Payments Architect in Bengaluru/i,
    });
    expect(divyaPin).toBeInTheDocument();

    const karthikPin = screen.getByRole('button', {
      name: /Karthik Subramanian, Data & Geospatial Engineer in Bengaluru/i,
    });
    expect(karthikPin).toBeInTheDocument();

    fireEvent.click(divyaPin);
    expect(onOpenProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'fl-divya-iyer',
        city: 'Bengaluru',
      })
    );

    const mapContainer = screen.getByLabelText('Interactive vector map of freelancer profiles');
    expect(mapContainer).toBeInTheDocument();

    expect(mockMapOptions[0]).toMatchObject({
      zoom: 10.8,
      minZoom: 10.8,
      maxZoom: 17.8,
      scrollZoom: false,
      dragPan: true,
      maxBounds: [
        [77.26, 12.68],
        [77.98, 13.28],
      ],
    });

    const zoomInBtn = screen.getByRole('button', { name: 'Zoom in' });
    const zoomOutBtn = screen.getByRole('button', { name: 'Zoom out' });
    expect(zoomOutBtn).toBeDisabled();
    expect(zoomInBtn).not.toBeDisabled();

    // 7 exact steps from 10.8 to 17.8
    mockEaseTo.mockClear();
    for (let step = 1; step <= 7; step += 1) {
      fireEvent.click(zoomInBtn);
      expect(mockEaseTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ zoom: Number((10.8 + step).toFixed(4)) })
      );
    }
    expect(zoomInBtn).toBeDisabled();
    expect(zoomOutBtn).not.toBeDisabled();

    // Mouse wheel roll down steps back by exactly 1 step
    fireEvent.wheel(mapContainer, { deltaY: 120 });
    expect(mockEaseTo).toHaveBeenLastCalledWith(
      expect.objectContaining({ zoom: 16.8 })
    );

    // Remaining 6 steps zoom out back to step 0 (10.8)
    for (let step = 5; step >= 0; step -= 1) {
      fireEvent.click(zoomOutBtn);
      expect(mockEaseTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ zoom: Number((10.8 + step).toFixed(4)) })
      );
    }
    expect(zoomOutBtn).toBeDisabled();
  });
});
