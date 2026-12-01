import request from "/src/utils/request.ts";
/**
* è®¡å / ä»»å¡å®ä½ / ä»»å¡å­æ®µ / ä»»å¡è§å¾ / ä»»å¡æ¨¡æ¿ æ¥å£
* (è®¡åä¸»è¡¨ pjt_plan_info, ä»»å¡ä¸»è¡¨ pjt_task, åå»ºè®¡ååå»ºä»»å¡)
*/
// ==================== è®¡å ====================
// é¡¹ç®ä¸è®¡ååè¡¨ (å«ä»»å¡æ°ç»è®¡)
export function planInfoList(projectId, keyword) {
	return request({
		url: "/project/plan-info/list",
		method: "get",
		params: {
			projectId,
			keyword
		}
	});
}
// è®¡åè¯¦æ
export function planInfoDetail(id) {
	return request({
		url: "/project/plan-info/" + id,
		method: "get"
	});
}
// æ°å¢è®¡å
export function planInfoAdd(obj) {
	return request({
		url: "/project/plan-info",
		method: "post",
		data: obj
	});
}
// ä¿®æ¹è®¡å
export function planInfoEdit(obj) {
	return request({
		url: "/project/plan-info",
		method: "put",
		data: obj
	});
}
// å é¤è®¡å
export function planInfoDel(id) {
	return request({
		url: "/project/plan-info/" + id,
		method: "delete"
	});
}
// ==================== ä»»å¡ ====================
// ä»»å¡åé¡µ (è®¡åä¸é»åè¡¨)
export function taskPage(query) {
	return request({
		url: "/project/task/page",
		method: "get",
		params: query
	});
}
// è®¡åä¸ä»»å¡åè¡¨ (çç¹å¾/æ )
export function taskList(planId) {
	return request({
		url: "/project/task/list",
		method: "get",
		params: { planId }
	});
}
// ä»»å¡è¯¦æ
export function taskDetail(id) {
	return request({
		url: "/project/task/" + id,
		method: "get"
	});
}
// æ°å¢ä»»å¡
export function taskAdd(obj) {
	return request({
		url: "/project/task",
		method: "post",
		data: obj
	});
}
// ä¿®æ¹ä»»å¡
export function taskEdit(obj) {
	return request({
		url: "/project/task",
		method: "put",
		data: obj
	});
}
// å é¤ä»»å¡
export function taskDel(id) {
	return request({
		url: "/project/task/" + id,
		method: "delete"
	});
}
// ä»ä»»å¡æ¨¡æ¿åå»º WBS ä»»å¡
export function taskFromTemplate(obj) {
	return request({
		url: "/project/task/from-template",
		method: "post",
		data: obj
	});
}
// ==================== ä»»å¡å­æ®µ ====================
// ä»»å¡å­æ®µå¨éåè¡¨
export function taskFieldList() {
	return request({
		url: "/project/task/field/list",
		method: "get"
	});
}
// ä»»å¡å­æ®µåæ°æ®åå¹¶æ¸å
export function taskFieldMeta() {
	return request({
		url: "/project/task/field/list-meta",
		method: "get"
	});
}
export function taskFieldAdd(obj) {
	return request({
		url: "/project/task/field",
		method: "post",
		data: obj
	});
}
export function taskFieldEdit(obj) {
	return request({
		url: "/project/task/field",
		method: "put",
		data: obj
	});
}
export function taskFieldDel(id) {
	return request({
		url: "/project/task/field/" + id,
		method: "delete"
	});
}
// ==================== ä»»å¡è§å¾ (ä»ç®¡çåé»è®¤è§å¾) ====================
export function taskViewEffective() {
	return request({
		url: "/project/task/view-config/effective",
		method: "get"
	});
}
export function taskViewSaveDefault(data) {
	return request({
		url: "/project/task/view-config/default",
		method: "put",
		data
	});
}
// ==================== ä»»å¡æ¨¡æ¿ ====================
export function taskTemplateList(keyword) {
	return request({
		url: "/project/task/template/list",
		method: "get",
		params: { keyword }
	});
}
export function taskTemplateDetail(id) {
	return request({
		url: "/project/task/template/" + id,
		method: "get"
	});
}
export function taskTemplateSave(obj) {
	return request({
		url: "/project/task/template",
		method: "post",
		data: obj
	});
}
export function taskTemplateDel(id) {
	return request({
		url: "/project/task/template/" + id,
		method: "delete"
	});
}
// å¯¼å¥æ¨¡æ¿ (Excel .xlsx/.xls æ MPP)
export function taskTemplateImport(id, file) {
	const formData = new FormData();
	formData.append("file", file);
	return request({
		url: "/project/task/template/" + id + "/import",
		method: "post",
		data: formData,
		headers: { "Content-Type": "multipart/form-data" }
	});
}
// æ ¡åæ¶é´åºçº¿ (æåºåæ¥ææ´ä½å¹³ç§»æ¨¡æ¿è¡æ¥æ)
export function taskTemplateBaseline(id, baselineDate) {
	return request({
		url: "/project/task/template/" + id + "/baseline",
		method: "put",
		params: { baselineDate }
	});
}

//# sourceMappingURL=data:application/json;base64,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O0NBQzlDLE9BQU8sUUFBUTtFQUNkLEtBQUssNEJBQTRCO0VBQ2pDLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7QUFFQSxPQUFPLFNBQVMsaUJBQWlCLEtBQWM7Q0FDOUMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGO0FBRUEsT0FBTyxTQUFTLGdCQUFnQixJQUFZO0NBQzNDLE9BQU8sUUFBUTtFQUNkLEtBQUssNEJBQTRCO0VBQ2pDLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLG1CQUFtQixJQUFZLE1BQVk7Q0FDMUQsTUFBTSxXQUFXLElBQUksU0FBUztDQUM5QixTQUFTLE9BQU8sUUFBUSxJQUFJO0NBQzVCLE9BQU8sUUFBUTtFQUNkLEtBQUssNEJBQTRCLEtBQUs7RUFDdEMsUUFBUTtFQUNSLE1BQU07RUFDTixTQUFTLEVBQUUsZ0JBQWdCLHNCQUFzQjtDQUNsRCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLHFCQUFxQixJQUFZLGNBQXNCO0NBQ3RFLE9BQU8sUUFBUTtFQUNkLEtBQUssNEJBQTRCLEtBQUs7RUFDdEMsUUFBUTtFQUNSLFFBQVEsRUFBRSxhQUFhO0NBQ3hCLENBQUM7QUFDRiIsIm5hbWVzIjpbXSwic291cmNlcyI6WyJ0YXNrLnRzIl0sInZlcnNpb24iOjMsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCByZXF1ZXN0IGZyb20gJy9AL3V0aWxzL3JlcXVlc3QnO1xuXG4vKipcbiAqIOiuoeWIkiAvIOS7u+WKoeWunuS9kyAvIOS7u+WKoeWtl+autSAvIOS7u+WKoeinhuWbviAvIOS7u+WKoeaooeadvyDmjqXlj6NcbiAqICjorqHliJLkuLvooaggcGp0X3BsYW5faW5mbywg5Lu75Yqh5Li76KGoIHBqdF90YXNrLCDlhYjlu7rorqHliJLlho3lu7rku7vliqEpXG4gKi9cblxuLy8gPT09PT09PT09PT09PT09PT09PT0g6K6h5YiSID09PT09PT09PT09PT09PT09PT09XG5cbi8vIOmhueebruS4i+iuoeWIkuWIl+ihqCAo5ZCr5Lu75Yqh5pWw57uf6K6hKVxuZXhwb3J0IGZ1bmN0aW9uIHBsYW5JbmZvTGlzdChwcm9qZWN0SWQ6IHN0cmluZywga2V5d29yZD86IHN0cmluZykge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvcGxhbi1pbmZvL2xpc3QnLFxuXHRcdG1ldGhvZDogJ2dldCcsXG5cdFx0cGFyYW1zOiB7IHByb2plY3RJZCwga2V5d29yZCB9LFxuXHR9KTtcbn1cblxuLy8g6K6h5YiS6K+m5oOFXG5leHBvcnQgZnVuY3Rpb24gcGxhbkluZm9EZXRhaWwoaWQ6IHN0cmluZykge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvcGxhbi1pbmZvLycgKyBpZCxcblx0XHRtZXRob2Q6ICdnZXQnLFxuXHR9KTtcbn1cblxuLy8g5paw5aKe6K6h5YiSXG5leHBvcnQgZnVuY3Rpb24gcGxhbkluZm9BZGQob2JqPzogT2JqZWN0KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC9wbGFuLWluZm8nLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IG9iaixcblx0fSk7XG59XG5cbi8vIOS/ruaUueiuoeWIklxuZXhwb3J0IGZ1bmN0aW9uIHBsYW5JbmZvRWRpdChvYmo/OiBPYmplY3QpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3BsYW4taW5mbycsXG5cdFx0bWV0aG9kOiAncHV0Jyxcblx0XHRkYXRhOiBvYmosXG5cdH0pO1xufVxuXG4vLyDliKDpmaTorqHliJJcbmV4cG9ydCBmdW5jdGlvbiBwbGFuSW5mb0RlbChpZDogc3RyaW5nKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC9wbGFuLWluZm8vJyArIGlkLFxuXHRcdG1ldGhvZDogJ2RlbGV0ZScsXG5cdH0pO1xufVxuXG4vLyA9PT09PT09PT09PT09PT09PT09PSDku7vliqEgPT09PT09PT09PT09PT09PT09PT1cblxuLy8g5Lu75Yqh5YiG6aG1ICjorqHliJLkuIvpkrvliJfooagpXG5leHBvcnQgZnVuY3Rpb24gdGFza1BhZ2UocXVlcnk/OiBPYmplY3QpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3Rhc2svcGFnZScsXG5cdFx0bWV0aG9kOiAnZ2V0Jyxcblx0XHRwYXJhbXM6IHF1ZXJ5LFxuXHR9KTtcbn1cblxuLy8g6K6h5YiS5LiL5Lu75Yqh5YiX6KGoICjnlJjnibnlm74v5qCRKVxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tMaXN0KHBsYW5JZDogc3RyaW5nKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL2xpc3QnLFxuXHRcdG1ldGhvZDogJ2dldCcsXG5cdFx0cGFyYW1zOiB7IHBsYW5JZCB9LFxuXHR9KTtcbn1cblxuLy8g5Lu75Yqh6K+m5oOFXG5leHBvcnQgZnVuY3Rpb24gdGFza0RldGFpbChpZDogc3RyaW5nKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrLycgKyBpZCxcblx0XHRtZXRob2Q6ICdnZXQnLFxuXHR9KTtcbn1cblxuLy8g5paw5aKe5Lu75YqhXG5leHBvcnQgZnVuY3Rpb24gdGFza0FkZChvYmo/OiBPYmplY3QpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3Rhc2snLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IG9iaixcblx0fSk7XG59XG5cbi8vIOS/ruaUueS7u+WKoVxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tFZGl0KG9iaj86IE9iamVjdCkge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvdGFzaycsXG5cdFx0bWV0aG9kOiAncHV0Jyxcblx0XHRkYXRhOiBvYmosXG5cdH0pO1xufVxuXG4vLyDliKDpmaTku7vliqFcbmV4cG9ydCBmdW5jdGlvbiB0YXNrRGVsKGlkOiBzdHJpbmcpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3Rhc2svJyArIGlkLFxuXHRcdG1ldGhvZDogJ2RlbGV0ZScsXG5cdH0pO1xufVxuXG4vLyDku47ku7vliqHmqKHmnb/liJvlu7ogV0JTIOS7u+WKoVxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tGcm9tVGVtcGxhdGUob2JqPzogT2JqZWN0KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL2Zyb20tdGVtcGxhdGUnLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IG9iaixcblx0fSk7XG59XG5cbi8vID09PT09PT09PT09PT09PT09PT09IOS7u+WKoeWtl+autSA9PT09PT09PT09PT09PT09PT09PVxuXG4vLyDku7vliqHlrZfmrrXlhajph4/liJfooahcbmV4cG9ydCBmdW5jdGlvbiB0YXNrRmllbGRMaXN0KCkge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvdGFzay9maWVsZC9saXN0Jyxcblx0XHRtZXRob2Q6ICdnZXQnLFxuXHR9KTtcbn1cblxuLy8g5Lu75Yqh5a2X5q615YWD5pWw5o2u5ZCI5bm25riF5Y2VXG5leHBvcnQgZnVuY3Rpb24gdGFza0ZpZWxkTWV0YSgpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3Rhc2svZmllbGQvbGlzdC1tZXRhJyxcblx0XHRtZXRob2Q6ICdnZXQnLFxuXHR9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tGaWVsZEFkZChvYmo/OiBPYmplY3QpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3Rhc2svZmllbGQnLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IG9iaixcblx0fSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0YXNrRmllbGRFZGl0KG9iaj86IE9iamVjdCkge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvdGFzay9maWVsZCcsXG5cdFx0bWV0aG9kOiAncHV0Jyxcblx0XHRkYXRhOiBvYmosXG5cdH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGFza0ZpZWxkRGVsKGlkOiBzdHJpbmcgfCBudW1iZXIpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy9wcm9qZWN0L3Rhc2svZmllbGQvJyArIGlkLFxuXHRcdG1ldGhvZDogJ2RlbGV0ZScsXG5cdH0pO1xufVxuXG4vLyA9PT09PT09PT09PT09PT09PT09PSDku7vliqHop4blm74gKOS7heeuoeeQhuWRmOm7mOiupOinhuWbvikgPT09PT09PT09PT09PT09PT09PT1cblxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tWaWV3RWZmZWN0aXZlKCkge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvdGFzay92aWV3LWNvbmZpZy9lZmZlY3RpdmUnLFxuXHRcdG1ldGhvZDogJ2dldCcsXG5cdH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGFza1ZpZXdTYXZlRGVmYXVsdChkYXRhOiB7IGNvbHVtbnM6IGFueVtdOyBmaWx0ZXJzOiBzdHJpbmdbXSB9KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL3ZpZXctY29uZmlnL2RlZmF1bHQnLFxuXHRcdG1ldGhvZDogJ3B1dCcsXG5cdFx0ZGF0YSxcblx0fSk7XG59XG5cbi8vID09PT09PT09PT09PT09PT09PT09IOS7u+WKoeaooeadvyA9PT09PT09PT09PT09PT09PT09PVxuXG5leHBvcnQgZnVuY3Rpb24gdGFza1RlbXBsYXRlTGlzdChrZXl3b3JkPzogc3RyaW5nKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL3RlbXBsYXRlL2xpc3QnLFxuXHRcdG1ldGhvZDogJ2dldCcsXG5cdFx0cGFyYW1zOiB7IGtleXdvcmQgfSxcblx0fSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0YXNrVGVtcGxhdGVEZXRhaWwoaWQ6IHN0cmluZykge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvdGFzay90ZW1wbGF0ZS8nICsgaWQsXG5cdFx0bWV0aG9kOiAnZ2V0Jyxcblx0fSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0YXNrVGVtcGxhdGVTYXZlKG9iaj86IE9iamVjdCkge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Byb2plY3QvdGFzay90ZW1wbGF0ZScsXG5cdFx0bWV0aG9kOiAncG9zdCcsXG5cdFx0ZGF0YTogb2JqLFxuXHR9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tUZW1wbGF0ZURlbChpZDogc3RyaW5nKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL3RlbXBsYXRlLycgKyBpZCxcblx0XHRtZXRob2Q6ICdkZWxldGUnLFxuXHR9KTtcbn1cblxuLy8g5a+85YWl5qih5p2/IChFeGNlbCAueGxzeC8ueGxzIOaIliBNUFApXG5leHBvcnQgZnVuY3Rpb24gdGFza1RlbXBsYXRlSW1wb3J0KGlkOiBzdHJpbmcsIGZpbGU6IEZpbGUpIHtcblx0Y29uc3QgZm9ybURhdGEgPSBuZXcgRm9ybURhdGEoKTtcblx0Zm9ybURhdGEuYXBwZW5kKCdmaWxlJywgZmlsZSk7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL3RlbXBsYXRlLycgKyBpZCArICcvaW1wb3J0Jyxcblx0XHRtZXRob2Q6ICdwb3N0Jyxcblx0XHRkYXRhOiBmb3JtRGF0YSxcblx0XHRoZWFkZXJzOiB7ICdDb250ZW50LVR5cGUnOiAnbXVsdGlwYXJ0L2Zvcm0tZGF0YScgfSxcblx0fSk7XG59XG5cbi8vIOagoeWHhuaXtumXtOWfuue6vyAo5oyJ5Z+65YeG5pel5pyf5pW05L2T5bmz56e75qih5p2/6KGM5pel5pyfKVxuZXhwb3J0IGZ1bmN0aW9uIHRhc2tUZW1wbGF0ZUJhc2VsaW5lKGlkOiBzdHJpbmcsIGJhc2VsaW5lRGF0ZTogc3RyaW5nKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvcHJvamVjdC90YXNrL3RlbXBsYXRlLycgKyBpZCArICcvYmFzZWxpbmUnLFxuXHRcdG1ldGhvZDogJ3B1dCcsXG5cdFx0cGFyYW1zOiB7IGJhc2VsaW5lRGF0ZSB9LFxuXHR9KTtcbn1cbiJdfQ==