import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount, enableAutoUnmount } from '@vue/test-utils';
import DxHtmlEditor from 'devextreme-vue/html-editor';
import HomeContent from '@/components/home/HomeContent.vue';

enableAutoUnmount(afterEach);

describe('HomeContent', () => {
  it('renders the html-editor', () => {
    const wrapper = mount(HomeContent);

    const htmlEditor = wrapper.find('.dx-htmleditor.dx-widget');
    expect(htmlEditor.exists()).toBe(true);
  });

  it('updates the iframe content when the editor value changes', async () => {
    const wrapper = mount(HomeContent, { attachTo: document.body });

    wrapper.findComponent(DxHtmlEditor).vm.instance.option('value', '<p>Changed markup</p>');
    await wrapper.find('.show-markup-button').trigger('click');

    await vi.waitFor(() => {
      const iframe = document.querySelector('.dx-popup-content iframe');
      expect(iframe?.getAttribute('srcdoc')).toContain('Changed markup');
    });
  });
});
