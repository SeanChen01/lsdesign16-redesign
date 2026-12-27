# 共用捲動樣式

所有原生 scrollbar 使用 src/sass/_scrollbars.sass 的全站配色。

平板可能自動隱藏原生 scrollbar，因此需要常駐提示的區域可使用以下結構：

```html
<div class="scroll-shell" data-scrollbar>
  <div class="scroll-area" data-scroll-area tabindex="0" aria-label="可上下捲動的內容">
    <!-- 內容 -->
  </div>
  <div class="scroll-indicator" aria-hidden="true">
    <span class="scroll-indicator-thumb"></span>
  </div>
</div>
```

父層需給定高度，或放在具有明確高度的 grid / flex 區域。main.js 會自動依內容長度與捲動位置更新滑塊；有溢位時才顯示。此軌道為視覺提示，手指、滑鼠滾輪與鍵盤捲動仍使用原生行為，滑塊本身不支援拖曳。

顏色可調整 CSS 變數 --scroll-track 與 --scroll-thumb。修改 Sass 後使用 npm run css 編譯。
