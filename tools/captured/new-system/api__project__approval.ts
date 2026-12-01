import request from "/src/utils/request.ts";
/**
* å·¥æ¶å®¡æ¹ç¸å³æ¥å£
*/
// å¾å®¡æ¹åè¡¨ (æ¯æç­é: workDate=å·¥ä½æ¥æyyyy-MM-ddãuserName=å¡«æ¥äººãkeyword=å³é®å­, é»è®¤è¿åå¨é¨å¹¶ææäº¤æ¶é´ååº)
export function approvalPending(query) {
	return request({
		url: "/project/timesheet/approval/pending",
		method: "get",
		params: query
	});
}
// ç«åä¿¡æ·±é¾å®ä½åæ® (timesheetIds=1,2,3)
export function approvalLocate(query) {
	return request({
		url: "/project/timesheet/approval/locate",
		method: "get",
		params: query
	});
}
// å®¡æ¹éè¿
export function approvalApprove(obj) {
	return request({
		url: "/project/timesheet/approval/approve",
		method: "post",
		data: obj
	});
}
// å®¡æ¹é©³å
export function approvalReject(obj) {
	return request({
		url: "/project/timesheet/approval/reject",
		method: "post",
		data: obj
	});
}
// å®¡æ¹è®°å½
export function approvalRecords(params) {
	return request({
		url: "/project/timesheet/approval/records",
		method: "get",
		params
	});
}

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsT0FBTyxhQUFhOzs7OztBQU9wQixPQUFPLFNBQVMsZ0JBQWdCLE9BQWdCO0NBQy9DLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsZUFBZSxPQUFnQjtDQUM5QyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLGdCQUFnQixLQUFjO0NBQzdDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsTUFBTTtDQUNQLENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsZUFBZSxLQUFjO0NBQzVDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsTUFBTTtDQUNQLENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsZ0JBQWdCLFFBQWlCO0NBQ2hELE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ0E7Q0FDVCxDQUFDO0FBQ0YiLCJuYW1lcyI6W10sInNvdXJjZXMiOlsiYXBwcm92YWwudHMiXSwidmVyc2lvbiI6Mywic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHJlcXVlc3QgZnJvbSAnL0AvdXRpbHMvcmVxdWVzdCc7XHJcblxyXG4vKipcclxuICog5bel5pe25a6h5om555u45YWz5o6l5Y+jXHJcbiAqL1xyXG5cclxuLy8g5b6F5a6h5om55YiX6KGoICjmlK/mjIHnrZvpgIk6IHdvcmtEYXRlPeW3peS9nOaXpeacn3l5eXktTU0tZGTjgIF1c2VyTmFtZT3loavmiqXkurrjgIFrZXl3b3JkPeWFs+mUruWtlywg6buY6K6k6L+U5Zue5YWo6YOo5bm25oyJ5o+Q5Lqk5pe26Ze05YCS5bqPKVxyXG5leHBvcnQgZnVuY3Rpb24gYXBwcm92YWxQZW5kaW5nKHF1ZXJ5PzogT2JqZWN0KSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvdGltZXNoZWV0L2FwcHJvdmFsL3BlbmRpbmcnLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHRcdHBhcmFtczogcXVlcnksXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOermeWGheS/oea3semTvuWumuS9jeWNleaNriAodGltZXNoZWV0SWRzPTEsMiwzKVxyXG5leHBvcnQgZnVuY3Rpb24gYXBwcm92YWxMb2NhdGUocXVlcnk/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQvYXBwcm92YWwvbG9jYXRlJyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0XHRwYXJhbXM6IHF1ZXJ5LFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDlrqHmibnpgJrov4dcclxuZXhwb3J0IGZ1bmN0aW9uIGFwcHJvdmFsQXBwcm92ZShvYmo/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQvYXBwcm92YWwvYXBwcm92ZScsXHJcblx0XHRtZXRob2Q6ICdwb3N0JyxcclxuXHRcdGRhdGE6IG9iaixcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5a6h5om56amz5ZueXHJcbmV4cG9ydCBmdW5jdGlvbiBhcHByb3ZhbFJlamVjdChvYmo/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQvYXBwcm92YWwvcmVqZWN0JyxcclxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxyXG5cdFx0ZGF0YTogb2JqLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDlrqHmibnorrDlvZVcclxuZXhwb3J0IGZ1bmN0aW9uIGFwcHJvdmFsUmVjb3JkcyhwYXJhbXM/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQvYXBwcm92YWwvcmVjb3JkcycsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdFx0cGFyYW1zOiBwYXJhbXMsXHJcblx0fSk7XHJcbn1cclxuIl19