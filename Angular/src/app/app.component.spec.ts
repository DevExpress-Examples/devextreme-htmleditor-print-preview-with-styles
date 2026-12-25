import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let compiled: HTMLElement;

  const getPreviewSource = (): string | null | undefined => document
    .querySelector('.dx-popup-content .preview-iframe')?.getAttribute('src');

  const showMarkup = async (): Promise<void> => {
    compiled.querySelector<HTMLElement>('.show-markup-button')?.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    let previewCount = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:preview-${++previewCount}`);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

    fixture = TestBed.createComponent(AppComponent);
    compiled = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
  });

  it('should render the dx-html-editor', () => {
    expect(compiled.querySelector('.dx-htmleditor.dx-widget')).toBeTruthy();
  });

  it('should open the popup with the preview when the toolbar button is clicked', async () => {
    await showMarkup();

    await vi.waitFor(() => expect(getPreviewSource()).toBe('blob:preview-1'));
  });

  it('should refresh the preview on the next click', async () => {
    await showMarkup();
    await showMarkup();

    await vi.waitFor(() => expect(getPreviewSource()).toBe('blob:preview-2'));
  });
});
