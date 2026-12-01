import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/views/project/approval/index.vue");import { defineComponent as _defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
import { useI18n } from "/node_modules/.vite/deps/vue-i18n.js?v=28adbe43";
import PendingPane from "/src/views/project/approval/components/PendingPane.vue";
import RecordsPane from "/src/views/project/approval/components/RecordsPane.vue";
import { defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";

import { ref } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const __default__ = defineComponent({ name: "ProjectApproval" });
const _sfc_main = /*@__PURE__*/ _defineComponent({
	...__default__,
	setup(__props, { expose: __expose }) {
		__expose();
		const { t } = useI18n();
		const activeTab = ref("pending");
		const pendingPaneRef = ref();
		const recordsPaneRef = ref();
		// ---------- Tab åæ¢: æ¯æ¬¡åæ¢éæ°å è½½å½åé¡µç­¾æ°æ® (æ°æ®å è½½åèå¨å Pane) ----------
		const handleTabChange = (name) => {
			if (name === "records") {
				recordsPaneRef.value?.reload();
			} else {
				pendingPaneRef.value?.reload();
			}
		};
		const __returned__ = {
			t,
			activeTab,
			pendingPaneRef,
			recordsPaneRef,
			handleTabChange,
			PendingPane,
			RecordsPane
		};
		Object.defineProperty(__returned__, "__isScriptSetup", {
			enumerable: false,
			value: true
		});
		return __returned__;
	}
});
import { createCommentVNode as _createCommentVNode, createVNode as _createVNode, resolveComponent as _resolveComponent, withCtx as _withCtx, createElementVNode as _createElementVNode, openBlock as _openBlock, createElementBlock as _createElementBlock } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const _hoisted_1 = { class: "layout-padding" };
const _hoisted_2 = { class: "layout-padding-auto layout-padding-view" };
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
	const _component_el_tab_pane = _resolveComponent("el-tab-pane");
	const _component_el_tabs = _resolveComponent("el-tabs");
	return _openBlock(), _createElementBlock("div", _hoisted_1, [_createElementVNode("div", _hoisted_2, [_createVNode(_component_el_tabs, {
		modelValue: $setup.activeTab,
		"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.activeTab = $event),
		onTabChange: $setup.handleTabChange
	}, {
		default: _withCtx(() => [
			_createCommentVNode(" å¾å®¡æ¹ (æ¯æå·¥ä½æ¥æ/å¡«æ¥äºº/å³é®å­ç­é, é»è®¤ææäº¤æ¶é´ååºå±ç¤ºå¨é¨): å«ç«åä¿¡æ·±é¾å®ä½ä¸å®¡æ¹/é©³åæä½ "),
			_createVNode(_component_el_tab_pane, {
				label: $setup.t("approval.pending"),
				name: "pending"
			}, {
				default: _withCtx(() => [_createVNode(
					$setup["PendingPane"],
					{ ref: "pendingPaneRef" },
					null,
					512
					/* NEED_PATCH */
				)]),
				_: 1
			}, 8, ["label"]),
			_createCommentVNode(" å®¡æ¹è®°å½ "),
			_createVNode(_component_el_tab_pane, {
				label: $setup.t("approval.recordsTitle"),
				name: "records"
			}, {
				default: _withCtx(() => [_createVNode(
					$setup["RecordsPane"],
					{ ref: "recordsPaneRef" },
					null,
					512
					/* NEED_PATCH */
				)]),
				_: 1
			}, 8, ["label"])
		]),
		_: 1
	}, 8, ["modelValue"])])]);
}
_sfc_main.__hmrId = "54ceb608";
typeof __VUE_HMR_RUNTIME__ !== "undefined" && __VUE_HMR_RUNTIME__.createRecord(_sfc_main.__hmrId, _sfc_main);
import.meta.hot.on("file-changed", ({ file }) => {
	__VUE_HMR_RUNTIME__.CHANGED_FILE = file;
});
import.meta.hot.accept((mod) => {
	if (!mod) return;
	const { default: updated, _rerender_only } = mod;
	if (_rerender_only) {
		__VUE_HMR_RUNTIME__.rerender(updated.__hmrId, updated.render);
	} else {
		__VUE_HMR_RUNTIME__.reload(updated.__hmrId, updated);
	}
});
import _export_sfc from "/@id/__x00__plugin-vue:export-helper";
export default /*#__PURE__*/ _export_sfc(_sfc_main, [["render", _sfc_render], ["__file", "D:/pigx-project/refactor-ui/src/views/project/approval/index.vue"]]);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IjtBQW1CQTtBQUNBO0FBQ0E7Ozs7Ozs7OztFQUVBO0VBRUE7RUFDQTtFQUNBOztFQUdBO0dBQ0E7SUFDQTtHQUNBO0lBQ0E7R0FDQTtFQUNBOzs7Ozs7Ozs7Ozs7Ozs7Ozs7cUJBbkNBO3FCQUNBOzs7O3NCQURBLG9CQWNBLE9BZEEsWUFjQSxDQWJBLG9CQVlBLE9BWkEsWUFZQSxDQVhBLGFBVUE7Y0FWQTsrREFBQTtFQUFBOzswQkFDQTtHQUFBO0dBQ0EsYUFFQTtJQUZBO0lBQUE7OzRCQUNBO0tBQUE7S0FBQTtLQUFBO0tBQUE7O0lBQUE7OztHQUdBO0dBQ0EsYUFFQTtJQUZBO0lBQUE7OzRCQUNBO0tBQUE7S0FBQTtLQUFBO0tBQUE7O0lBQUEiLCJuYW1lcyI6W10sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VzIjpbImluZGV4LnZ1ZSJdLCJzb3VyY2VzQ29udGVudCI6WyI8dGVtcGxhdGU+XG5cdDxkaXYgY2xhc3M9XCJsYXlvdXQtcGFkZGluZ1wiPlxuXHRcdDxkaXYgY2xhc3M9XCJsYXlvdXQtcGFkZGluZy1hdXRvIGxheW91dC1wYWRkaW5nLXZpZXdcIj5cblx0XHRcdDxlbC10YWJzIHYtbW9kZWw9XCJhY3RpdmVUYWJcIiBAdGFiLWNoYW5nZT1cImhhbmRsZVRhYkNoYW5nZVwiPlxuXHRcdFx0XHQ8IS0tIOW+heWuoeaJuSAo5pSv5oyB5bel5L2c5pel5pyfL+Whq+aKpeS6ui/lhbPplK7lrZfnrZvpgIksIOm7mOiupOaMieaPkOS6pOaXtumXtOWAkuW6j+WxleekuuWFqOmDqCk6IOWQq+ermeWGheS/oea3semTvuWumuS9jeS4juWuoeaJuS/pqbPlm57mk43kvZwgLS0+XG5cdFx0XHRcdDxlbC10YWItcGFuZSA6bGFiZWw9XCJ0KCdhcHByb3ZhbC5wZW5kaW5nJylcIiBuYW1lPVwicGVuZGluZ1wiPlxuXHRcdFx0XHRcdDxwZW5kaW5nLXBhbmUgcmVmPVwicGVuZGluZ1BhbmVSZWZcIiAvPlxuXHRcdFx0XHQ8L2VsLXRhYi1wYW5lPlxuXG5cdFx0XHRcdDwhLS0g5a6h5om56K6w5b2VIC0tPlxuXHRcdFx0XHQ8ZWwtdGFiLXBhbmUgOmxhYmVsPVwidCgnYXBwcm92YWwucmVjb3Jkc1RpdGxlJylcIiBuYW1lPVwicmVjb3Jkc1wiPlxuXHRcdFx0XHRcdDxyZWNvcmRzLXBhbmUgcmVmPVwicmVjb3Jkc1BhbmVSZWZcIiAvPlxuXHRcdFx0XHQ8L2VsLXRhYi1wYW5lPlxuXHRcdFx0PC9lbC10YWJzPlxuXHRcdDwvZGl2PlxuXHQ8L2Rpdj5cbjwvdGVtcGxhdGU+XG5cbjxzY3JpcHQgbGFuZz1cInRzXCIgbmFtZT1cIlByb2plY3RBcHByb3ZhbFwiIHNldHVwPlxuaW1wb3J0IHsgdXNlSTE4biB9IGZyb20gJ3Z1ZS1pMThuJztcbmltcG9ydCBQZW5kaW5nUGFuZSBmcm9tICcuL2NvbXBvbmVudHMvUGVuZGluZ1BhbmUudnVlJztcbmltcG9ydCBSZWNvcmRzUGFuZSBmcm9tICcuL2NvbXBvbmVudHMvUmVjb3Jkc1BhbmUudnVlJztcblxuY29uc3QgeyB0IH0gPSB1c2VJMThuKCk7XG5cbmNvbnN0IGFjdGl2ZVRhYiA9IHJlZigncGVuZGluZycpO1xuY29uc3QgcGVuZGluZ1BhbmVSZWYgPSByZWYoKTtcbmNvbnN0IHJlY29yZHNQYW5lUmVmID0gcmVmKCk7XG5cbi8vIC0tLS0tLS0tLS0gVGFiIOWIh+aNojog5q+P5qyh5YiH5o2i6YeN5paw5Yqg6L295b2T5YmN6aG1562+5pWw5o2uICjmlbDmja7liqDovb3lhoXogZrlnKjlkIQgUGFuZSkgLS0tLS0tLS0tLVxuY29uc3QgaGFuZGxlVGFiQ2hhbmdlID0gKG5hbWU6IHN0cmluZyB8IG51bWJlcikgPT4ge1xuXHRpZiAobmFtZSA9PT0gJ3JlY29yZHMnKSB7XG5cdFx0cmVjb3Jkc1BhbmVSZWYudmFsdWU/LnJlbG9hZCgpO1xuXHR9IGVsc2Uge1xuXHRcdHBlbmRpbmdQYW5lUmVmLnZhbHVlPy5yZWxvYWQoKTtcblx0fVxufTtcbjwvc2NyaXB0PlxuIl0sImZpbGUiOiJEOi9waWd4LXByb2plY3QvcmVmYWN0b3ItdWkvc3JjL3ZpZXdzL3Byb2plY3QvYXBwcm92YWwvaW5kZXgudnVlIn0=