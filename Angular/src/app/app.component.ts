import { Component, inject, signal, viewChild, OnDestroy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import type { SafeResourceUrl } from '@angular/platform-browser';
import {
  DxButtonModule, DxHtmlEditorComponent, DxHtmlEditorModule, DxPopupModule,
} from 'devextreme-angular';
import { HtmlPreviewHelper } from './helpers/html-preview-helper';
import { Service } from './app.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  providers: [Service],
  imports: [DxButtonModule, DxHtmlEditorModule, DxPopupModule],
})
export class AppComponent implements OnDestroy {
  readonly editor = viewChild.required<DxHtmlEditorComponent>(DxHtmlEditorComponent);

  readonly popupVisible = signal(false);
  readonly previewContent = signal<SafeResourceUrl | null>(null);
  markup: string;
  
  private currentPreviewUrl: string | null = null;
  previewButtonOptions: any;
  private readonly sanitizer = inject(DomSanitizer);

  constructor() {
    this.markup = inject(Service).getMarkup();
    this.previewButtonOptions = {
      text: 'Show markup',
      stylingMode: 'text',
      elementAttr: { class: 'show-markup-button' },
      onClick: this.showMarkupPreview
    };
  }


  showMarkupPreview = () => {
    const rawHtml = this.editor().instance.getQuillInstance().root.innerHTML;
    
    const fullHtml = HtmlPreviewHelper.buildFullDocument({
      content: rawHtml,
      styles: HtmlPreviewHelper.getParentStyles(),
      bodyClass: document.body.className,
      containerClasses: document.querySelector('.dx-viewport')?.className || 'dx-viewport',
      editorClasses: HtmlPreviewHelper.filterEditorClasses(this.editor().instance.element().classList)
    });

    this.refreshPreviewBlob(fullHtml);
    this.popupVisible.set(true);
  };

  private refreshPreviewBlob(html: string): void {
    if (this.currentPreviewUrl) URL.revokeObjectURL(this.currentPreviewUrl);
    
    const blob = new Blob([html], { type: 'text/html' });
    this.currentPreviewUrl = URL.createObjectURL(blob);
    this.previewContent.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.currentPreviewUrl));
  }

  ngOnDestroy(): void {
    if (this.currentPreviewUrl) URL.revokeObjectURL(this.currentPreviewUrl);
  }
}