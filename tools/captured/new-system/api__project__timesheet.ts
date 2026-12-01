import request from "/src/utils/request.ts";
import { getValue } from "/src/api/admin/param.ts";
/**
* å·¥æ¶å¡«æ¥ç¸å³æ¥å£
*/
export const DEFAULT_BACKFILL_DAYS = 1;
/**
* è¯»åç³»ç»åæ°ãå·¥æ¶æè¿å¡«æ¥å¤©æ°ãï¼æªéç½®/éæ³æ¶è¿åé»è®¤å¼
* åæ°é®ä¸åç«¯ä¿æä¸è´: PJT_TIMESHEET_BACKFILL_DAYS
*/
export async function loadBackfillDays() {
	try {
		const { data } = await getValue("PJT_TIMESHEET_BACKFILL_DAYS");
		const days = Number(data);
		if (days > 0) {
			return days;
		}
	} catch {}
	return DEFAULT_BACKFILL_DAYS;
}
// æçå·¥æ¶åé¡µåè¡¨
export function timesheetMyPage(query) {
	return request({
		url: "/project/timesheet/my",
		method: "get",
		params: query
	});
}
// ä¸ªäººæ¥åè§å¾ (ææ)
export function timesheetCalendar(query) {
	return request({
		url: "/project/timesheet/calendar",
		method: "get",
		params: query
	});
}
// å¯å¡«æ¥ é¡¹ç®âè®¡åâä»»å¡ çº§èéé¡¹ (å·¥æ¶å¡«æ¥è¡¨åä¸ç¨)
export function timesheetFillOptions() {
	return request({
		url: "/project/timesheet/fill-options",
		method: "get"
	});
}
// ä»»å¡è¯¦æ (å·¥æ¶å¡«æ¥è¡¨ååæ¾ä¸ç¨)
export function timesheetTaskDetails(id) {
	return request({
		url: "/project/timesheet/task-details/" + id,
		method: "get"
	});
}
// å¡«æ¥å·¥æ¶
export function timesheetAdd(obj) {
	return request({
		url: "/project/timesheet",
		method: "post",
		data: obj
	});
}
// ä¿®æ¹å·¥æ¶
export function timesheetEdit(obj) {
	return request({
		url: "/project/timesheet",
		method: "put",
		data: obj
	});
}
// å é¤å·¥æ¶
export function timesheetDel(id) {
	return request({
		url: "/project/timesheet/" + id,
		method: "delete"
	});
}
// æäº¤å®¡æ¹
export function timesheetSubmit(obj) {
	return request({
		url: "/project/timesheet/submit",
		method: "post",
		data: obj
	});
}
// å¨ç»´åº¦å¡«æ¥ç©éµ (æçä»»å¡ Ã å¨ä¸~å¨æ¥)
export function timesheetWeeklyMatrix(query) {
	return request({
		url: "/project/timesheet/weekly-matrix",
		method: "get",
		params: query
	});
}
// é©³åæªå¤çå·¥æ¶æ¡ç®
export function timesheetRejectedPending() {
	return request({
		url: "/project/timesheet/rejected-pending",
		method: "get"
	});
}
// åæ¢é©³åè®°å½ isshow ç¶æ (æ¶è/åæ¶æ¶è)
export function timesheetToggleIsShow(id) {
	return request({
		url: `/project/timesheet/rejected-isshow/${id}`,
		method: "put"
	});
}

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsT0FBTyxhQUFhO0FBQ3BCLFNBQVMsZ0JBQWdCOzs7O0FBTXpCLE9BQU8sTUFBTSx3QkFBd0I7Ozs7O0FBTXJDLE9BQU8sZUFBZSxtQkFBb0M7Q0FDekQsSUFBSTtFQUNILE1BQU0sRUFBRSxTQUFTLE1BQU0sU0FBUyw2QkFBNkI7RUFDN0QsTUFBTSxPQUFPLE9BQU8sSUFBSTtFQUN4QixJQUFJLE9BQU8sR0FBRztHQUNiLE9BQU87RUFDUjtDQUNELFFBQVEsQ0FFUjtDQUNBLE9BQU87QUFDUjs7QUFHQSxPQUFPLFNBQVMsZ0JBQWdCLE9BQWdCO0NBQy9DLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsa0JBQWtCLE9BQWdCO0NBQ2pELE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0VBQ1IsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsdUJBQXVCO0NBQ3RDLE9BQU8sUUFBUTtFQUNkLEtBQUs7RUFDTCxRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxxQkFBcUIsSUFBWTtDQUNoRCxPQUFPLFFBQVE7RUFDZCxLQUFLLHFDQUFxQztFQUMxQyxRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxhQUFhLEtBQWM7Q0FDMUMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxjQUFjLEtBQWM7Q0FDM0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxhQUFhLElBQVk7Q0FDeEMsT0FBTyxRQUFRO0VBQ2QsS0FBSyx3QkFBd0I7RUFDN0IsUUFBUTtDQUNULENBQUM7QUFDRjs7QUFHQSxPQUFPLFNBQVMsZ0JBQWdCLEtBQWM7Q0FDN0MsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixNQUFNO0NBQ1AsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUyxzQkFBc0IsT0FBZ0I7Q0FDckQsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7RUFDUixRQUFRO0NBQ1QsQ0FBQztBQUNGOztBQUdBLE9BQU8sU0FBUywyQkFBMkI7Q0FDMUMsT0FBTyxRQUFRO0VBQ2QsS0FBSztFQUNMLFFBQVE7Q0FDVCxDQUFDO0FBQ0Y7O0FBR0EsT0FBTyxTQUFTLHNCQUFzQixJQUFxQjtDQUMxRCxPQUFPLFFBQVE7RUFDZCxLQUFLLHNDQUFzQztFQUMzQyxRQUFRO0NBQ1QsQ0FBQztBQUNGIiwibmFtZXMiOltdLCJzb3VyY2VzIjpbInRpbWVzaGVldC50cyJdLCJ2ZXJzaW9uIjozLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgcmVxdWVzdCBmcm9tICcvQC91dGlscy9yZXF1ZXN0JztcclxuaW1wb3J0IHsgZ2V0VmFsdWUgfSBmcm9tICcvQC9hcGkvYWRtaW4vcGFyYW0nO1xyXG5cclxuLyoqXHJcbiAqIOW3peaXtuWhq+aKpeebuOWFs+aOpeWPo1xyXG4gKi9cclxuXHJcbmV4cG9ydCBjb25zdCBERUZBVUxUX0JBQ0tGSUxMX0RBWVMgPSAxO1xyXG5cclxuLyoqXHJcbiAqIOivu+WPluezu+e7n+WPguaVsOOAjOW3peaXtuacgOi/n+Whq+aKpeWkqeaVsOOAje+8jOacqumFjee9ri/pnZ7ms5Xml7bov5Tlm57pu5jorqTlgLxcclxuICog5Y+C5pWw6ZSu5LiO5ZCO56uv5L+d5oyB5LiA6Ie0OiBQSlRfVElNRVNIRUVUX0JBQ0tGSUxMX0RBWVNcclxuICovXHJcbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkQmFja2ZpbGxEYXlzKCk6IFByb21pc2U8bnVtYmVyPiB7XHJcblx0dHJ5IHtcclxuXHRcdGNvbnN0IHsgZGF0YSB9ID0gYXdhaXQgZ2V0VmFsdWUoJ1BKVF9USU1FU0hFRVRfQkFDS0ZJTExfREFZUycpO1xyXG5cdFx0Y29uc3QgZGF5cyA9IE51bWJlcihkYXRhKTtcclxuXHRcdGlmIChkYXlzID4gMCkge1xyXG5cdFx0XHRyZXR1cm4gZGF5cztcclxuXHRcdH1cclxuXHR9IGNhdGNoIHtcclxuXHRcdC8vIOWPguaVsOivu+WPluWksei0peS9v+eUqOm7mOiupOWAvFxyXG5cdH1cclxuXHRyZXR1cm4gREVGQVVMVF9CQUNLRklMTF9EQVlTO1xyXG59XHJcblxyXG4vLyDmiJHnmoTlt6Xml7bliIbpobXliJfooahcclxuZXhwb3J0IGZ1bmN0aW9uIHRpbWVzaGVldE15UGFnZShxdWVyeT86IE9iamVjdCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3RpbWVzaGVldC9teScsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdFx0cGFyYW1zOiBxdWVyeSxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5Liq5Lq65pel5Y6G6KeG5Zu+ICjmjInmnIgpXHJcbmV4cG9ydCBmdW5jdGlvbiB0aW1lc2hlZXRDYWxlbmRhcihxdWVyeT86IE9iamVjdCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3RpbWVzaGVldC9jYWxlbmRhcicsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdFx0cGFyYW1zOiBxdWVyeSxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5Y+v5aGr5oqlIOmhueebruKGkuiuoeWIkuKGkuS7u+WKoSDnuqfogZTpgInpobkgKOW3peaXtuWhq+aKpeihqOWNleS4k+eUqClcclxuZXhwb3J0IGZ1bmN0aW9uIHRpbWVzaGVldEZpbGxPcHRpb25zKCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3RpbWVzaGVldC9maWxsLW9wdGlvbnMnLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5Lu75Yqh6K+m5oOFICjlt6Xml7bloavmiqXooajljZXlm57mmL7kuJPnlKgpXHJcbmV4cG9ydCBmdW5jdGlvbiB0aW1lc2hlZXRUYXNrRGV0YWlscyhpZDogc3RyaW5nKSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvdGltZXNoZWV0L3Rhc2stZGV0YWlscy8nICsgaWQsXHJcblx0XHRtZXRob2Q6ICdnZXQnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDloavmiqXlt6Xml7ZcclxuZXhwb3J0IGZ1bmN0aW9uIHRpbWVzaGVldEFkZChvYmo/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQnLFxyXG5cdFx0bWV0aG9kOiAncG9zdCcsXHJcblx0XHRkYXRhOiBvYmosXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOS/ruaUueW3peaXtlxyXG5leHBvcnQgZnVuY3Rpb24gdGltZXNoZWV0RWRpdChvYmo/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQnLFxyXG5cdFx0bWV0aG9kOiAncHV0JyxcclxuXHRcdGRhdGE6IG9iaixcclxuXHR9KTtcclxufVxyXG5cclxuLy8g5Yig6Zmk5bel5pe2XHJcbmV4cG9ydCBmdW5jdGlvbiB0aW1lc2hlZXREZWwoaWQ6IHN0cmluZykge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3RpbWVzaGVldC8nICsgaWQsXHJcblx0XHRtZXRob2Q6ICdkZWxldGUnLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDmj5DkuqTlrqHmiblcclxuZXhwb3J0IGZ1bmN0aW9uIHRpbWVzaGVldFN1Ym1pdChvYmo/OiBPYmplY3QpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6ICcvcHJvamVjdC90aW1lc2hlZXQvc3VibWl0JyxcclxuXHRcdG1ldGhvZDogJ3Bvc3QnLFxyXG5cdFx0ZGF0YTogb2JqLFxyXG5cdH0pO1xyXG59XHJcblxyXG4vLyDlkajnu7TluqbloavmiqXnn6npmLUgKOaIkeeahOS7u+WKoSDDlyDlkajkuIB+5ZGo5pelKVxyXG5leHBvcnQgZnVuY3Rpb24gdGltZXNoZWV0V2Vla2x5TWF0cml4KHF1ZXJ5PzogT2JqZWN0KSB7XHJcblx0cmV0dXJuIHJlcXVlc3Qoe1xyXG5cdFx0dXJsOiAnL3Byb2plY3QvdGltZXNoZWV0L3dlZWtseS1tYXRyaXgnLFxyXG5cdFx0bWV0aG9kOiAnZ2V0JyxcclxuXHRcdHBhcmFtczogcXVlcnksXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOmps+WbnuacquWkhOeQhuW3peaXtuadoeebrlxyXG5leHBvcnQgZnVuY3Rpb24gdGltZXNoZWV0UmVqZWN0ZWRQZW5kaW5nKCkge1xyXG5cdHJldHVybiByZXF1ZXN0KHtcclxuXHRcdHVybDogJy9wcm9qZWN0L3RpbWVzaGVldC9yZWplY3RlZC1wZW5kaW5nJyxcclxuXHRcdG1ldGhvZDogJ2dldCcsXHJcblx0fSk7XHJcbn1cclxuXHJcbi8vIOWIh+aNoumps+WbnuiusOW9lSBpc3Nob3cg54q25oCBICjmlLbol48v5Y+W5raI5pS26JePKVxyXG5leHBvcnQgZnVuY3Rpb24gdGltZXNoZWV0VG9nZ2xlSXNTaG93KGlkOiBzdHJpbmcgfCBudW1iZXIpIHtcclxuXHRyZXR1cm4gcmVxdWVzdCh7XHJcblx0XHR1cmw6IGAvcHJvamVjdC90aW1lc2hlZXQvcmVqZWN0ZWQtaXNzaG93LyR7aWR9YCxcclxuXHRcdG1ldGhvZDogJ3B1dCcsXHJcblx0fSk7XHJcbn1cclxuIl19