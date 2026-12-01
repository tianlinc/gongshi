import request from "/src/utils/request.ts";
// æ¥è¯¢ç¨æ·é¦é¡µæ°æ®çæ¿
export function queryTaskData() {
	return request({
		url: "/task/task/queryTaskData",
		method: "get"
	});
}
// æ¥è¯¢æéè¯¦ç»ä¿¡æ¯
export function queryMineCCDetail(param) {
	return request({
		url: "/task/processCopy/querySingleDetail",
		method: "get",
		params: param
	});
}
/**
* æéç»æç
*
* @param data
*/
export function queryMineCC(data) {
	return request({
		url: "/task/process-instance/queryMineCC",
		method: "post",
		data
	});
}
/**
* æ¥è¯¢å¾åä»»å¡
*
* @param data
*/
export function queryMineTask(data) {
	return request({
		url: "/task/process-instance/queryMineTask",
		method: "post",
		data
	});
}
/**
* é¡¹ç®ç»´åº¦æµç¨å¾åï¼å½åç¨æ·å¨æå®é¡¹ç®å³èæµç¨å®ä¾ä¸çå¾åä»»å¡è¡ï¼taskId/name/taskName/createTimeï¼
*
* @param projectId é¡¹ç®ID
*/
export function listProjectMyTodos(projectId) {
	return request({
		url: `/task/process-instance/project/${projectId}/my-todos`,
		method: "get"
	});
}
// ç»ææµç¨
export function stopProcessInstance(param) {
	return request({
		url: "/task/task/stopProcessInstance",
		method: "post",
		data: param
	});
}
// æ¤åæµç¨
export function withdrawProcessInstance(param) {
	return request({
		url: "/task/task/withdrawProcessInstance",
		method: "post",
		data: param
	});
}
/**
* æ¥è¯¢æåèµ·çä»»å¡
*
* @param data
*/
export function queryMineStarted(data) {
	return request({
		url: "/task/process-instance/queryMineStarted",
		method: "post",
		data
	});
}
// æ¥è¯¢å½åç¨æ·å·²åä»»å¡
export function queryMineEndTask(param) {
	return request({
		url: "/task/process-instance/queryMineEndTask",
		method: "post",
		data: param
	});
}
/**
* æ¥è¯¢ä»»å¡è¯¦ç»ä¿¡æ¯
*
* @param data
*/
export function queryTask(taskId, view) {
	return request({
		url: "/task/task/queryTask",
		method: "get",
		params: {
			taskId,
			view
		}
	});
}
/**
* åè¿è¡ä¸­çå¹¶è¡ä¼ç­¾èç¹è¿½å å®¡æ¹äºº
*/
export function addSign(data) {
	return request({
		url: "/task/task/addSign",
		method: "post",
		data
	});
}
// å®æä»»å¡
export function completeTask(param) {
	return request({
		url: "/task/task/completeTask",
		method: "post",
		data: param
	});
}
// å®æä»»å¡
export function transferTask(param) {
	return request({
		url: "/task/task/setAssignee",
		method: "post",
		data: param
	});
}
/**
* éæ°æäº¤ä»»å¡ï¼é©³åå°åèµ·äººåï¼
* å½æµç¨è¢«é©³åå°åèµ·äººæ¶ï¼åèµ·äººä½¿ç¨æ­¤æ¹æ³éæ°ç¼è¾è¡¨åå¹¶æäº¤
*
* @param param åå« taskId å formData
*/
export function resubmitTask(param) {
	return request({
		url: "/task/task/resubmitTask",
		method: "post",
		data: param
	});
}
// æ ¼å¼åæµç¨èç¹æ¾ç¤º
export function formatStartNodeShow(param) {
	return request({
		url: "/task/process-instance/formatStartNodeShow",
		method: "post",
		data: param
	});
}

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsT0FBTyxhQUFhOztBQUlwQixPQUFPLFNBQVMsZ0JBQWdCO0NBQy9CLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxrQkFBa0IsT0FBWTtDQUM3QyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7Ozs7OztBQU9BLE9BQU8sU0FBUyxZQUFZLE1BQVc7Q0FDdEMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDRjtDQUNQLENBQUM7QUFDRjs7Ozs7O0FBT0EsT0FBTyxTQUFTLGNBQWMsTUFBVztDQUN4QyxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNGO0NBQ1AsQ0FBQztBQUNGOzs7Ozs7QUFPQSxPQUFPLFNBQVMsbUJBQW1CLFdBQTRCO0NBQzlELE9BQU8sUUFBUTtFQUNkLEtBQUssa0NBQWtDLFVBQVU7RUFDakQsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsb0JBQW9CLE9BQVk7Q0FDL0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyx3QkFBd0IsT0FBc0M7Q0FDN0UsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOzs7Ozs7QUFPQSxPQUFPLFNBQVMsaUJBQWlCLE1BQVc7Q0FDM0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDRjtDQUNQLENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsaUJBQWlCLE9BQU87Q0FDdkMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOzs7Ozs7QUFPQSxPQUFPLFNBQVMsVUFBVSxRQUFnQixNQUFlO0NBQ3hELE9BQU8sUUFBb0I7RUFDMUIsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRO0dBQUU7R0FBUTtFQUFLO0NBQ3hCLENBQUM7QUFDRjs7OztBQUtBLE9BQU8sU0FBUyxRQUFRLE1BQXNCO0NBQzdDLE9BQU8sUUFBdUI7RUFDN0IsS0FBSztFQUNMLFFBQVE7RUFDUjtDQUNELENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsYUFBYSxPQUFlO0NBQzNDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsTUFBTTtDQUNQLENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsYUFBYSxPQUFlO0NBQzNDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsTUFBTTtDQUNQLENBQUM7QUFDRjs7Ozs7OztBQVFBLE9BQU8sU0FBUyxhQUFhLE9BQWU7Q0FDM0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxvQkFBb0IsT0FBZTtDQUNsRCxPQUFPLFFBQVE7RUFDZCxLQUFLO0VBQ0wsUUFBUTtFQUNSLE1BQU07Q0FDUCxDQUFDO0FBQ0YiLCJuYW1lcyI6W10sInNvdXJjZXMiOlsiaW5kZXgudHMiXSwidmVyc2lvbiI6Mywic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHJlcXVlc3QgZnJvbSAnL0AvdXRpbHMvcmVxdWVzdCc7XG5pbXBvcnQgdHlwZSB7IEFkZFNpZ25SZXF1ZXN0LCBBZGRTaWduUmVzdWx0LCBUYXNrRGV0YWlsIH0gZnJvbSAnL0AvdHlwZXMvZmxvdy10YXNrJztcblxuLy8g5p+l6K+i55So5oi36aaW6aG15pWw5o2u55yL5p2/XG5leHBvcnQgZnVuY3Rpb24gcXVlcnlUYXNrRGF0YSgpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy90YXNrL3Rhc2svcXVlcnlUYXNrRGF0YScsXG5cdFx0bWV0aG9kOiAnZ2V0Jyxcblx0fSk7XG59XG5cbi8vIOafpeivouaKhOmAgeivpue7huS/oeaBr1xuZXhwb3J0IGZ1bmN0aW9uIHF1ZXJ5TWluZUNDRGV0YWlsKHBhcmFtOiBhbnkpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy90YXNrL3Byb2Nlc3NDb3B5L3F1ZXJ5U2luZ2xlRGV0YWlsJyxcblx0XHRtZXRob2Q6ICdnZXQnLFxuXHRcdHBhcmFtczogcGFyYW0sXG5cdH0pO1xufVxuXG4vKipcbiAqIOaKhOmAgee7meaIkeeahFxuICpcbiAqIEBwYXJhbSBkYXRhXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBxdWVyeU1pbmVDQyhkYXRhOiBhbnkpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy90YXNrL3Byb2Nlc3MtaW5zdGFuY2UvcXVlcnlNaW5lQ0MnLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IGRhdGEsXG5cdH0pO1xufVxuXG4vKipcbiAqIOafpeivouW+heWKnuS7u+WKoVxuICpcbiAqIEBwYXJhbSBkYXRhXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBxdWVyeU1pbmVUYXNrKGRhdGE6IGFueSkge1xuXHRyZXR1cm4gcmVxdWVzdCh7XG5cdFx0dXJsOiAnL3Rhc2svcHJvY2Vzcy1pbnN0YW5jZS9xdWVyeU1pbmVUYXNrJyxcblx0XHRtZXRob2Q6ICdwb3N0Jyxcblx0XHRkYXRhOiBkYXRhLFxuXHR9KTtcbn1cblxuLyoqXG4gKiDpobnnm67nu7TluqbmtYHnqIvlvoXlip7vvIjlvZPliY3nlKjmiLflnKjmjIflrprpobnnm67lhbPogZTmtYHnqIvlrp7kvovkuIrnmoTlvoXlip7ku7vliqHooYzvvJp0YXNrSWQvbmFtZS90YXNrTmFtZS9jcmVhdGVUaW1l77yJXG4gKlxuICogQHBhcmFtIHByb2plY3RJZCDpobnnm65JRFxuICovXG5leHBvcnQgZnVuY3Rpb24gbGlzdFByb2plY3RNeVRvZG9zKHByb2plY3RJZDogc3RyaW5nIHwgbnVtYmVyKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6IGAvdGFzay9wcm9jZXNzLWluc3RhbmNlL3Byb2plY3QvJHtwcm9qZWN0SWR9L215LXRvZG9zYCxcblx0XHRtZXRob2Q6ICdnZXQnLFxuXHR9KTtcbn1cblxuLy8g57uT5p2f5rWB56iLXG5leHBvcnQgZnVuY3Rpb24gc3RvcFByb2Nlc3NJbnN0YW5jZShwYXJhbTogYW55KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvdGFzay90YXNrL3N0b3BQcm9jZXNzSW5zdGFuY2UnLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IHBhcmFtLFxuXHR9KTtcbn1cblxuLy8g5pKk5Zue5rWB56iLXG5leHBvcnQgZnVuY3Rpb24gd2l0aGRyYXdQcm9jZXNzSW5zdGFuY2UocGFyYW06IHsgcHJvY2Vzc0luc3RhbmNlSWQ6IHN0cmluZyB9KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvdGFzay90YXNrL3dpdGhkcmF3UHJvY2Vzc0luc3RhbmNlJyxcblx0XHRtZXRob2Q6ICdwb3N0Jyxcblx0XHRkYXRhOiBwYXJhbSxcblx0fSk7XG59XG5cbi8qKlxuICog5p+l6K+i5oiR5Y+R6LW355qE5Lu75YqhXG4gKlxuICogQHBhcmFtIGRhdGFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHF1ZXJ5TWluZVN0YXJ0ZWQoZGF0YTogYW55KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvdGFzay9wcm9jZXNzLWluc3RhbmNlL3F1ZXJ5TWluZVN0YXJ0ZWQnLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IGRhdGEsXG5cdH0pO1xufVxuXG4vLyDmn6Xor6LlvZPliY3nlKjmiLflt7Llip7ku7vliqFcbmV4cG9ydCBmdW5jdGlvbiBxdWVyeU1pbmVFbmRUYXNrKHBhcmFtKSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvdGFzay9wcm9jZXNzLWluc3RhbmNlL3F1ZXJ5TWluZUVuZFRhc2snLFxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxuXHRcdGRhdGE6IHBhcmFtLFxuXHR9KTtcbn1cblxuLyoqXG4gKiDmn6Xor6Lku7vliqHor6bnu4bkv6Hmga9cbiAqXG4gKiBAcGFyYW0gZGF0YVxuICovXG5leHBvcnQgZnVuY3Rpb24gcXVlcnlUYXNrKHRhc2tJZDogc3RyaW5nLCB2aWV3OiBib29sZWFuKSB7XG5cdHJldHVybiByZXF1ZXN0PFRhc2tEZXRhaWw+KHtcblx0XHR1cmw6ICcvdGFzay90YXNrL3F1ZXJ5VGFzaycsXG5cdFx0bWV0aG9kOiAnZ2V0Jyxcblx0XHRwYXJhbXM6IHsgdGFza0lkLCB2aWV3IH0sXG5cdH0pO1xufVxuXG4vKipcbiAqIOWQkei/kOihjOS4reeahOW5tuihjOS8muetvuiKgueCuei/veWKoOWuoeaJueS6ulxuICovXG5leHBvcnQgZnVuY3Rpb24gYWRkU2lnbihkYXRhOiBBZGRTaWduUmVxdWVzdCkge1xuXHRyZXR1cm4gcmVxdWVzdDxBZGRTaWduUmVzdWx0Pih7XG5cdFx0dXJsOiAnL3Rhc2svdGFzay9hZGRTaWduJyxcblx0XHRtZXRob2Q6ICdwb3N0Jyxcblx0XHRkYXRhLFxuXHR9KTtcbn1cblxuLy8g5a6M5oiQ5Lu75YqhXG5leHBvcnQgZnVuY3Rpb24gY29tcGxldGVUYXNrKHBhcmFtOiBPYmplY3QpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy90YXNrL3Rhc2svY29tcGxldGVUYXNrJyxcblx0XHRtZXRob2Q6ICdwb3N0Jyxcblx0XHRkYXRhOiBwYXJhbSxcblx0fSk7XG59XG5cbi8vIOWujOaIkOS7u+WKoVxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zZmVyVGFzayhwYXJhbTogT2JqZWN0KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvdGFzay90YXNrL3NldEFzc2lnbmVlJyxcblx0XHRtZXRob2Q6ICdwb3N0Jyxcblx0XHRkYXRhOiBwYXJhbSxcblx0fSk7XG59XG5cbi8qKlxuICog6YeN5paw5o+Q5Lqk5Lu75Yqh77yI6amz5Zue5Yiw5Y+R6LW35Lq65ZCO77yJXG4gKiDlvZPmtYHnqIvooqvpqbPlm57liLDlj5Hotbfkurrml7bvvIzlj5Hotbfkurrkvb/nlKjmraTmlrnms5Xph43mlrDnvJbovpHooajljZXlubbmj5DkuqRcbiAqXG4gKiBAcGFyYW0gcGFyYW0g5YyF5ZCrIHRhc2tJZCDlkowgZm9ybURhdGFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlc3VibWl0VGFzayhwYXJhbTogT2JqZWN0KSB7XG5cdHJldHVybiByZXF1ZXN0KHtcblx0XHR1cmw6ICcvdGFzay90YXNrL3Jlc3VibWl0VGFzaycsXG5cdFx0bWV0aG9kOiAncG9zdCcsXG5cdFx0ZGF0YTogcGFyYW0sXG5cdH0pO1xufVxuXG4vLyDmoLzlvI/ljJbmtYHnqIvoioLngrnmmL7npLpcbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRTdGFydE5vZGVTaG93KHBhcmFtOiBPYmplY3QpIHtcblx0cmV0dXJuIHJlcXVlc3Qoe1xuXHRcdHVybDogJy90YXNrL3Byb2Nlc3MtaW5zdGFuY2UvZm9ybWF0U3RhcnROb2RlU2hvdycsXG5cdFx0bWV0aG9kOiAncG9zdCcsXG5cdFx0ZGF0YTogcGFyYW0sXG5cdH0pO1xufVxuIl19