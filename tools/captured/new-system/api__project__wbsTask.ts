import request from "/src/utils/request.ts";
/**
* é¡¹ç® / è®¡å / WBS ä»»å¡ / é¡¹ç®ç»æå æ¥å£
*/
// ==================== é¡¹ç® ====================
// é¡¹ç®åé¡µ
export function projectPage(query) {
	return request({
		url: "/project/project/page",
		method: "get",
		params: query
	});
}
// å½åç¨æ·å¯è§é¡¹ç®åé¡µ (å¬å±é¡¹ç® + æ¬äººæåé¡¹ç®ï¼ç®¡çåå¨é)
export function myProjectPage(query) {
	return request({
		url: "/project/project/page/my",
		method: "get",
		params: query
	});
}
// é¡¹ç®åé¡µæç´¢ (ä¸»è¡¨æ¡ä»¶ + å¨æç­é, è¿åè¡å«æ©å±å­æ®µå¼; è§å¾éç½®åè¡¨é¡µä¸ç¨)
export function projectPageSearch(data) {
	return request({
		url: "/project/project/page/search",
		method: "post",
		params: {
			current: data?.current,
			size: data?.size
		},
		data
	});
}
// é¡¹ç®è¯¦æ
export function projectDetails(id) {
	return request({
		url: "/project/project/details/" + id,
		method: "get"
	});
}
// é¡¹ç®è¯¦æ (æ´é¡µ: ä¸»è¡¨å­æ®µ + çå½å¨æé¶æ®µåºå + æ©å±å­æ®µå¼)
export function projectDetail(id) {
	return request({
		url: "/project/project/" + id + "/detail",
		method: "get"
	});
}
// æ°å¢é¡¹ç®
export function projectAdd(obj) {
	return request({
		url: "/project/project",
		method: "post",
		data: obj
	});
}
// ä¿®æ¹é¡¹ç®
export function projectEdit(obj) {
	return request({
		url: "/project/project",
		method: "put",
		data: obj
	});
}
// å é¤é¡¹ç®
export function projectDel(id) {
	return request({
		url: "/project/project/" + id,
		method: "delete"
	});
}
// ==================== è®¡å ====================
// é¡¹ç®ä¸è®¡ååè¡¨
export function planList(projectId) {
	return request({
		url: "/project/plan/list",
		method: "get",
		params: { projectId }
	});
}
// æ°å¢è®¡å
export function planAdd(obj) {
	return request({
		url: "/project/plan",
		method: "post",
		data: obj
	});
}
// ä¿®æ¹è®¡å
export function planEdit(obj) {
	return request({
		url: "/project/plan",
		method: "put",
		data: obj
	});
}
// å é¤è®¡å
export function planDel(id) {
	return request({
		url: "/project/plan/" + id,
		method: "delete"
	});
}
// ==================== é¡¹ç®ç»æå ====================
// æååé¡µ
export function memberPage(query) {
	return request({
		url: "/project/project/member/page",
		method: "get",
		params: query
	});
}
// é¡¹ç®æååè¡¨
export function memberList(projectId) {
	return request({
		url: "/project/project/member/list",
		method: "get",
		params: { projectId }
	});
}
// å½åç¨æ·å¨é¡¹ç®åçè§è²æéå¹¶é (tabs/funcs; éé¡¹ç®æåææ ä»»ä½å¾éè¿åç©ºéå)
export function memberMyPerm(projectId) {
	return request({
		url: "/project/project/member/my-perm",
		method: "get",
		params: { projectId }
	});
}
// ç¨æ·ä¸æåè¡¨
export function memberUsers() {
	return request({
		url: "/project/project/member/users",
		method: "get"
	});
}
// æ¹éæ°å¢æå
export function memberAdd(data) {
	return request({
		url: "/project/project/member",
		method: "post",
		data
	});
}
// ä¿®æ¹æå
export function memberEdit(obj) {
	return request({
		url: "/project/project/member",
		method: "put",
		data: obj
	});
}
// å é¤æå
export function memberDel(id) {
	return request({
		url: "/project/project/member/" + id,
		method: "delete"
	});
}
// äººåæ¿æ¢ (è¢«æ¿æ¢äººè§è²ä¸å, åç«¯å¼æ­¥é®ä»¶éç¥åæ¹)
export function memberReplace(data) {
	return request({
		url: "/project/project/member/replace",
		method: "post",
		data
	});
}
// æåå¯¼åº (æé¡µé¢å±ç¤ºå¯¼åº; ids éç©ºæ¶åªå¯¼åºå¾éè¡å¹¶ä¿æé¡µé¢é¡ºåº)
export function memberExport(projectId, ids) {
	return request({
		url: "/project/project/member/export",
		method: "get",
		params: {
			projectId,
			ids
		},
		responseType: "blob"
	});
}
// æåå¯¼å¥æ¨¡æ¿ä¸è½½ (ä¸å: è§è² / è§è²ç¼å· / ç¨æ·é®ç®±)
export function memberTemplate() {
	return request({
		url: "/project/project/member/template",
		method: "get",
		responseType: "blob"
	});
}
// æåå¯¼å¥ (Excel ä¸å: è§è² / è§è²ç¼å· / ç¨æ·é®ç®±; å¨é¨æ ¡éªéè¿æå¯¼å¥)
export function memberImport(projectId, file) {
	const formData = new FormData();
	formData.append("file", file);
	return request({
		url: "/project/project/member/import",
		method: "post",
		params: { projectId },
		data: formData,
		headers: { "Content-Type": "multipart/form-data" }
	});
}
// ä¿å­æåæå¨æåº (ææ°ç»é¡ºåº 1..N)
export function memberSort(memberIds) {
	return request({
		url: "/project/project/member/sort",
		method: "post",
		data: memberIds
	});
}
// ==================== WBS ä»»å¡ ====================
// é¡¹ç®âè®¡åâä»»å¡ ä¸å±æ 
export function wbsTaskTree(query) {
	return request({
		url: "/project/wbs/task/tree",
		method: "get",
		params: query
	});
}
// å¯å¡«æ¥ä»»å¡åè¡¨ (å·¥æ¶å¡«æ¥-æçä»»å¡)
export function wbsTaskSelectable() {
	return request({
		url: "/project/wbs/task/selectable",
		method: "get"
	});
}
// é¡¹ç®ä¸ä»»å¡ä¸æéé¡¹ (ç¶ä»»å¡/åç½®èç¹éæ©)
export function wbsTaskOptions(projectId) {
	return request({
		url: "/project/wbs/task/options",
		method: "get",
		params: { projectId }
	});
}
// æ°å¢ä»»å¡
export function wbsTaskAdd(obj) {
	return request({
		url: "/project/wbs/task",
		method: "post",
		data: obj
	});
}
// ä¿®æ¹ä»»å¡
export function wbsTaskEdit(obj) {
	return request({
		url: "/project/wbs/task",
		method: "put",
		data: obj
	});
}
// å é¤ä»»å¡
export function wbsTaskDel(id) {
	return request({
		url: "/project/wbs/task/" + id,
		method: "delete"
	});
}
// å¤é¨ç³»ç»ä»»å¡æ¹éå¯¼å¥
export function wbsTaskImport(list) {
	return request({
		url: "/project/wbs/task/import",
		method: "post",
		data: list
	});
}

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsT0FBTyxhQUFhOzs7Ozs7QUFTcEIsT0FBTyxTQUFTLFlBQVksT0FBZ0I7Q0FDM0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxjQUFjLE9BQWdCO0NBQzdDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsa0JBQWtCLE1BQWU7Q0FDaEQsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRO0dBQUUsU0FBVSxNQUFjO0dBQVMsTUFBTyxNQUFjO0VBQUs7RUFDckU7Q0FDRCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLGVBQWUsSUFBWTtDQUMxQyxPQUFPLFFBQVE7RUFDZCxLQUFLLDhCQUE4QjtFQUNuQyxRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxjQUFjLElBQVk7Q0FDekMsT0FBTyxRQUFRO0VBQ2QsS0FBSyxzQkFBc0IsS0FBSztFQUNoQyxRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxXQUFXLEtBQWM7Q0FDeEMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxZQUFZLEtBQWM7Q0FDekMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxXQUFXLElBQVk7Q0FDdEMsT0FBTyxRQUFRO0VBQ2QsS0FBSyxzQkFBc0I7RUFDM0IsUUFBUTtDQUNULENBQUM7QUFDRjs7O0FBS0EsT0FBTyxTQUFTLFNBQVMsV0FBbUI7Q0FDM0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRLEVBQUUsVUFBVTtDQUNyQixDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLFFBQVEsS0FBYztDQUNyQyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLE1BQU07Q0FDUCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLFNBQVMsS0FBYztDQUN0QyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLE1BQU07Q0FDUCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLFFBQVEsSUFBWTtDQUNuQyxPQUFPLFFBQVE7RUFDZCxLQUFLLG1CQUFtQjtFQUN4QixRQUFRO0NBQ1QsQ0FBQztBQUNGOzs7QUFLQSxPQUFPLFNBQVMsV0FBVyxPQUFnQjtDQUMxQyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLFdBQVcsV0FBbUI7Q0FDN0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRLEVBQUUsVUFBVTtDQUNyQixDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLGFBQWEsV0FBbUI7Q0FDL0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRLEVBQUUsVUFBVTtDQUNyQixDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLGNBQWM7Q0FDN0IsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7O0FBa0NBLE9BQU8sU0FBUyxVQUFVLE1BQXVCO0NBQ2hELE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1I7Q0FDRCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLFdBQVcsS0FBYztDQUN4QyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLE1BQU07Q0FDUCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLFVBQVUsSUFBcUI7Q0FDOUMsT0FBTyxRQUFRO0VBQ2QsS0FBSyw2QkFBNkI7RUFDbEMsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsY0FBYyxNQUEyQjtDQUN4RCxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSO0NBQ0QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxhQUFhLFdBQW1CLEtBQTJCO0NBQzFFLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUTtHQUFFO0dBQVc7RUFBSTtFQUN6QixjQUFjO0NBQ2YsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxpQkFBaUI7Q0FDaEMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixjQUFjO0NBQ2YsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxhQUFhLFdBQW1CLE1BQVk7Q0FDM0QsTUFBTSxXQUFXLElBQUksU0FBUztDQUM5QixTQUFTLE9BQU8sUUFBUSxJQUFJO0NBQzVCLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUSxFQUFFLFVBQVU7RUFDcEIsTUFBTTtFQUNOLFNBQVMsRUFBRSxnQkFBZ0Isc0JBQXNCO0NBQ2xELENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsV0FBVyxXQUFnQztDQUMxRCxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLE1BQU07Q0FDUCxDQUFDO0FBQ0Y7OztBQUtBLE9BQU8sU0FBUyxZQUFZLE9BQWdCO0NBQzNDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsb0JBQW9CO0NBQ25DLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxlQUFlLFdBQW1CO0NBQ2pELE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUSxFQUFFLFVBQVU7Q0FDckIsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxXQUFXLEtBQWM7Q0FDeEMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxZQUFZLEtBQWM7Q0FDekMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxXQUFXLElBQVk7Q0FDdEMsT0FBTyxRQUFRO0VBQ2QsS0FBSyx1QkFBdUI7RUFDNUIsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsY0FBYyxNQUFlO0NBQzVDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsTUFBTTtDQUNQLENBQUM7QUFDRiIsIm5hbWVzIjpbXSwic291cmNlcyI6WyJ3YnNUYXNrLnRzIl0sInZlcnNpb24iOjMsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCByZXF1ZXN0IGZyb20gJy9AL3V0aWxzL3JlcXVlc3QnO1xyXG5cclxuLyoqXHJcbiAqIOmhueebriAvIOiuoeWIkiAvIFdCUyDku7vliqEgLyDpobnnm67nu4TmiJDlkZgg5o6l5Y+jXHJcbiAqL1xyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT0g6aG555uuID09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vLyDpobnnm67liIbpobVcclxuZXhwb3J0IGZ1bmN0aW9uIHByb2plY3RQYWdlKHF1ZXJ5PzogT2JqZWN0KSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC9wYWdlJyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0XHRwYXJhbXM6IHF1ZXJ5LFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDlvZPliY3nlKjmiLflj6/op4Hpobnnm67liIbpobUgKOWFrOWFsemhueebriArIOacrOS6uuaIkOWRmOmhueebru+8m+euoeeQhuWRmOWFqOmHjylcclxuZXhwb3J0IGZ1bmN0aW9uIG15UHJvamVjdFBhZ2UocXVlcnk/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wcm9qZWN0L3BhZ2UvbXknLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHRcdHBhcmFtczogcXVlcnksXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOmhueebruWIhumhteaQnOe0oiAo5Li76KGo5p2h5Lu2ICsg5Yqo5oCB562b6YCJLCDov5Tlm57ooYzlkKvmianlsZXlrZfmrrXlgLw7IOinhuWbvumFjee9ruWIl+ihqOmhteS4k+eUqClcclxuZXhwb3J0IGZ1bmN0aW9uIHByb2plY3RQYWdlU2VhcmNoKGRhdGE/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wcm9qZWN0L3BhZ2Uvc2VhcmNoJyxcclxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxyXG5cdFx0cGFyYW1zOiB7IGN1cnJlbnQ6IChkYXRhIGFzIGFueSk/LmN1cnJlbnQsIHNpemU6IChkYXRhIGFzIGFueSk/LnNpemUgfSxcclxuXHRcdGRhdGEsXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOmhueebruivpuaDhVxyXG5leHBvcnQgZnVuY3Rpb24gcHJvamVjdERldGFpbHMoaWQ6IHN0cmluZykge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3Byb2plY3QvZGV0YWlscy8nICsgaWQsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDpobnnm67or6bmg4UgKOaVtOmhtTog5Li76KGo5a2X5q61ICsg55Sf5ZG95ZGo5pyf6Zi25q615bqP5YiXICsg5omp5bGV5a2X5q615YC8KVxyXG5leHBvcnQgZnVuY3Rpb24gcHJvamVjdERldGFpbChpZDogc3RyaW5nKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC8nICsgaWQgKyAnL2RldGFpbCcsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDmlrDlop7pobnnm65cclxuZXhwb3J0IGZ1bmN0aW9uIHByb2plY3RBZGQob2JqPzogT2JqZWN0KSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdCcsXHJcblx0XHRtZXRob2Q6ICdwb3N0JyxcclxuXHRcdGRhdGE6IG9iaixcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5L+u5pS56aG555uuXHJcbmV4cG9ydCBmdW5jdGlvbiBwcm9qZWN0RWRpdChvYmo/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wcm9qZWN0JyxcclxuXHRcdG1ldGhvZDogJ3B1dCcsXHJcblx0XHRkYXRhOiBvYmosXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOWIoOmZpOmhueebrlxyXG5leHBvcnQgZnVuY3Rpb24gcHJvamVjdERlbChpZDogc3RyaW5nKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC8nICsgaWQsXHJcblx0XHRtZXRob2Q6ICdkZWxldGUnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PSDorqHliJIgPT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8vIOmhueebruS4i+iuoeWIkuWIl+ihqFxyXG5leHBvcnQgZnVuY3Rpb24gcGxhbkxpc3QocHJvamVjdElkOiBzdHJpbmcpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wbGFuL2xpc3QnLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHRcdHBhcmFtczogeyBwcm9qZWN0SWQgfSxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5paw5aKe6K6h5YiSXHJcbmV4cG9ydCBmdW5jdGlvbiBwbGFuQWRkKG9iaj86IE9iamVjdCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3BsYW4nLFxyXG5cdFx0bWV0aG9kOiAncG9zdCcsXHJcblx0XHRkYXRhOiBvYmosXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOS/ruaUueiuoeWIklxyXG5leHBvcnQgZnVuY3Rpb24gcGxhbkVkaXQob2JqPzogT2JqZWN0KSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcGxhbicsXHJcblx0XHRtZXRob2Q6ICdwdXQnLFxyXG5cdFx0ZGF0YTogb2JqLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDliKDpmaTorqHliJJcclxuZXhwb3J0IGZ1bmN0aW9uIHBsYW5EZWwoaWQ6IHN0cmluZykge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3BsYW4vJyArIGlkLFxyXG5cdFx0bWV0aG9kOiAnZGVsZXRlJyxcclxuXHR9KTtcclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT0g6aG555uu57uE5oiQ5ZGYID09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vLyDmiJDlkZjliIbpobVcclxuZXhwb3J0IGZ1bmN0aW9uIG1lbWJlclBhZ2UocXVlcnk/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wcm9qZWN0L21lbWJlci9wYWdlJyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0XHRwYXJhbXM6IHF1ZXJ5LFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDpobnnm67miJDlkZjliJfooahcclxuZXhwb3J0IGZ1bmN0aW9uIG1lbWJlckxpc3QocHJvamVjdElkOiBzdHJpbmcpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wcm9qZWN0L21lbWJlci9saXN0JyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0XHRwYXJhbXM6IHsgcHJvamVjdElkIH0sXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOW9k+WJjeeUqOaIt+WcqOmhueebruWGheeahOinkuiJsuadg+mZkOW5tumbhiAodGFicy9mdW5jczsg6Z2e6aG555uu5oiQ5ZGY5oiW5peg5Lu75L2V5Yu+6YCJ6L+U5Zue56m66ZuG5ZCIKVxyXG5leHBvcnQgZnVuY3Rpb24gbWVtYmVyTXlQZXJtKHByb2plY3RJZDogc3RyaW5nKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC9tZW1iZXIvbXktcGVybScsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdFx0cGFyYW1zOiB7IHByb2plY3RJZCB9LFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDnlKjmiLfkuIvmi4nliJfooahcclxuZXhwb3J0IGZ1bmN0aW9uIG1lbWJlclVzZXJzKCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3Byb2plY3QvbWVtYmVyL3VzZXJzJyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOmhueebruaIkOWRmCAo5oiQ5ZGY6KGM5Y+q5a2YIHVzZXJJZCArIHJvbGVJZCwg5bGV56S65a2X5q615LiO5omA5bGe6KeS6Imy5L+h5oGv55Sx5ZCO56uv5a6e5pe25Zue5aGrKVxyXG5leHBvcnQgaW50ZXJmYWNlIFByb2plY3RNZW1iZXIge1xyXG5cdGlkOiBzdHJpbmcgfCBudW1iZXI7XHJcblx0cHJvamVjdElkPzogc3RyaW5nO1xyXG5cdHVzZXJJZDogc3RyaW5nIHwgbnVtYmVyO1xyXG5cdHJvbGVJZD86IHN0cmluZyB8IG51bWJlciB8IG51bGw7XHJcblx0cm9sZT86IHN0cmluZztcclxuXHRuYW1lPzogc3RyaW5nO1xyXG5cdHVzZXJuYW1lPzogc3RyaW5nO1xyXG5cdHVzZXJDb2RlPzogc3RyaW5nO1xyXG5cdGRlcHROYW1lPzogc3RyaW5nO1xyXG5cdGVtYWlsPzogc3RyaW5nO1xyXG5cdHJvbGVOYW1lPzogc3RyaW5nO1xyXG5cdHJvbGVDb2RlPzogc3RyaW5nO1xyXG59XHJcblxyXG4vLyDmibnph4/mlrDlop7miJDlkZjovb3ojbcgKHVzZXJJZHMg5Lit5bey5Zyo6aG555uu5YW25LuW6KeS6Imy55qE55So5oi3OiBtb3ZlIOS4jeS4uiB0cnVlIOaXtuWQjuerr+aKpemUmSwgbW92ZT10cnVlIOaXtuenu+WKqOWIsOacrOinkuiJsilcclxuZXhwb3J0IGludGVyZmFjZSBNZW1iZXJBZGRQYXJhbXMge1xyXG5cdHByb2plY3RJZDogc3RyaW5nO1xyXG5cdHJvbGVJZDogc3RyaW5nIHwgbnVtYmVyO1xyXG5cdHVzZXJJZHM6IChzdHJpbmcgfCBudW1iZXIpW107XHJcblx0bW92ZT86IGJvb2xlYW47XHJcbn1cclxuXHJcbi8vIOS6uuWRmOabv+aNoui9veiNt1xyXG5leHBvcnQgaW50ZXJmYWNlIE1lbWJlclJlcGxhY2VQYXJhbXMge1xyXG5cdHByb2plY3RJZDogc3RyaW5nO1xyXG5cdG1lbWJlcklkOiBzdHJpbmcgfCBudW1iZXI7XHJcblx0bmV3VXNlcklkOiBzdHJpbmcgfCBudW1iZXI7XHJcbn1cclxuXHJcbi8vIOaJuemHj+aWsOWinuaIkOWRmFxyXG5leHBvcnQgZnVuY3Rpb24gbWVtYmVyQWRkKGRhdGE6IE1lbWJlckFkZFBhcmFtcykge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3Byb2plY3QvbWVtYmVyJyxcclxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxyXG5cdFx0ZGF0YSxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5L+u5pS55oiQ5ZGYXHJcbmV4cG9ydCBmdW5jdGlvbiBtZW1iZXJFZGl0KG9iaj86IE9iamVjdCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3Byb2plY3QvbWVtYmVyJyxcclxuXHRcdG1ldGhvZDogJ3B1dCcsXHJcblx0XHRkYXRhOiBvYmosXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOWIoOmZpOaIkOWRmFxyXG5leHBvcnQgZnVuY3Rpb24gbWVtYmVyRGVsKGlkOiBzdHJpbmcgfCBudW1iZXIpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC9wcm9qZWN0L21lbWJlci8nICsgaWQsXHJcblx0XHRtZXRob2Q6ICdkZWxldGUnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDkurrlkZjmm7/mjaIgKOiiq+abv+aNouS6uuinkuiJsuS4jeWPmCwg5ZCO56uv5byC5q2l6YKu5Lu26YCa55+l5Y+M5pa5KVxyXG5leHBvcnQgZnVuY3Rpb24gbWVtYmVyUmVwbGFjZShkYXRhOiBNZW1iZXJSZXBsYWNlUGFyYW1zKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC9tZW1iZXIvcmVwbGFjZScsXHJcblx0XHRtZXRob2Q6ICdwb3N0JyxcclxuXHRcdGRhdGEsXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOaIkOWRmOWvvOWHuiAo5oyJ6aG16Z2i5bGV56S65a+85Ye6OyBpZHMg6Z2e56m65pe25Y+q5a+85Ye65Yu+6YCJ6KGM5bm25L+d5oyB6aG16Z2i6aG65bqPKVxyXG5leHBvcnQgZnVuY3Rpb24gbWVtYmVyRXhwb3J0KHByb2plY3RJZDogc3RyaW5nLCBpZHM/OiAoc3RyaW5nIHwgbnVtYmVyKVtdKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC9tZW1iZXIvZXhwb3J0JyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0XHRwYXJhbXM6IHsgcHJvamVjdElkLCBpZHMgfSxcclxuXHRcdHJlc3BvbnNlVHlwZTogJ2Jsb2InLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDmiJDlkZjlr7zlhaXmqKHmnb/kuIvovb0gKOS4ieWIlzog6KeS6ImyIC8g6KeS6Imy57yW5Y+3IC8g55So5oi36YKu566xKVxyXG5leHBvcnQgZnVuY3Rpb24gbWVtYmVyVGVtcGxhdGUoKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvcHJvamVjdC9tZW1iZXIvdGVtcGxhdGUnLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHRcdHJlc3BvbnNlVHlwZTogJ2Jsb2InLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDmiJDlkZjlr7zlhaUgKEV4Y2VsIOS4ieWIlzog6KeS6ImyIC8g6KeS6Imy57yW5Y+3IC8g55So5oi36YKu566xOyDlhajpg6jmoKHpqozpgJrov4fmiY3lr7zlhaUpXHJcbmV4cG9ydCBmdW5jdGlvbiBtZW1iZXJJbXBvcnQocHJvamVjdElkOiBzdHJpbmcsIGZpbGU6IEZpbGUpIHtcclxuXHRjb25zdCBmb3JtRGF0YSA9IG5ldyBGb3JtRGF0YSgpO1xyXG5cdGZvcm1EYXRhLmFwcGVuZCgnZmlsZScsIGZpbGUpO1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3Byb2plY3QvbWVtYmVyL2ltcG9ydCcsXHJcblx0XHRtZXRob2Q6ICdwb3N0JyxcclxuXHRcdHBhcmFtczogeyBwcm9qZWN0SWQgfSxcclxuXHRcdGRhdGE6IGZvcm1EYXRhLFxyXG5cdFx0aGVhZGVyczogeyAnQ29udGVudC1UeXBlJzogJ211bHRpcGFydC9mb3JtLWRhdGEnIH0sXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOS/neWtmOaIkOWRmOaJi+WKqOaOkuW6jyAo5oyJ5pWw57uE6aG65bqPIDEuLk4pXHJcbmV4cG9ydCBmdW5jdGlvbiBtZW1iZXJTb3J0KG1lbWJlcklkczogKHN0cmluZyB8IG51bWJlcilbXSkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3Byb2plY3QvbWVtYmVyL3NvcnQnLFxyXG5cdFx0bWV0aG9kOiAncG9zdCcsXHJcblx0XHRkYXRhOiBtZW1iZXJJZHMsXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vID09PT09PT09PT09PT09PT09PT09IFdCUyDku7vliqEgPT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8vIOmhueebruKGkuiuoeWIkuKGkuS7u+WKoSDkuInlsYLmoJFcclxuZXhwb3J0IGZ1bmN0aW9uIHdic1Rhc2tUcmVlKHF1ZXJ5PzogT2JqZWN0KSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3Qvd2JzL3Rhc2svdHJlZScsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdFx0cGFyYW1zOiBxdWVyeSxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5Y+v5aGr5oql5Lu75Yqh5YiX6KGoICjlt6Xml7bloavmiqUt5oiR55qE5Lu75YqhKVxyXG5leHBvcnQgZnVuY3Rpb24gd2JzVGFza1NlbGVjdGFibGUoKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3Qvd2JzL3Rhc2svc2VsZWN0YWJsZScsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDpobnnm67kuIvku7vliqHkuIvmi4npgInpobkgKOeItuS7u+WKoS/liY3nva7oioLngrnpgInmi6kpXHJcbmV4cG9ydCBmdW5jdGlvbiB3YnNUYXNrT3B0aW9ucyhwcm9qZWN0SWQ6IHN0cmluZykge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3dicy90YXNrL29wdGlvbnMnLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHRcdHBhcmFtczogeyBwcm9qZWN0SWQgfSxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5paw5aKe5Lu75YqhXHJcbmV4cG9ydCBmdW5jdGlvbiB3YnNUYXNrQWRkKG9iaj86IE9iamVjdCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3dicy90YXNrJyxcclxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxyXG5cdFx0ZGF0YTogb2JqLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDkv67mlLnku7vliqFcclxuZXhwb3J0IGZ1bmN0aW9uIHdic1Rhc2tFZGl0KG9iaj86IE9iamVjdCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3dicy90YXNrJyxcclxuXHRcdG1ldGhvZDogJ3B1dCcsXHJcblx0XHRkYXRhOiBvYmosXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOWIoOmZpOS7u+WKoVxyXG5leHBvcnQgZnVuY3Rpb24gd2JzVGFza0RlbChpZDogc3RyaW5nKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3Qvd2JzL3Rhc2svJyArIGlkLFxyXG5cdFx0bWV0aG9kOiAnZGVsZXRlJyxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5aSW6YOo57O757uf5Lu75Yqh5om56YeP5a+85YWlXHJcbmV4cG9ydCBmdW5jdGlvbiB3YnNUYXNrSW1wb3J0KGxpc3Q/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC93YnMvdGFzay9pbXBvcnQnLFxyXG5cdFx0bWV0aG9kOiAncG9zdCcsXHJcblx0XHRkYXRhOiBsaXN0LFxyXG5cdH0pO1xyXG59XHJcbiJdfQ==