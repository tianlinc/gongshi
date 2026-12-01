import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/views/project/timesheet/form.vue");import { defineComponent as _defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
import { useMessage, useMessageBox } from "/src/hooks/message.ts";
import { timesheetAdd, timesheetEdit, timesheetSubmit, loadBackfillDays, DEFAULT_BACKFILL_DAYS, timesheetFillOptions, timesheetTaskDetails } from "/src/api/project/timesheet.ts";
import { useI18n } from "/node_modules/.vite/deps/vue-i18n.js?v=28adbe43";
import { defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";

import { ref, computed, reactive, onMounted, nextTick } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const __default__ = defineComponent({ name: "PrjTimesheetDialog" });
const _sfc_main = /*@__PURE__*/ _defineComponent({
	...__default__,
	emits: ["refresh"],
	setup(__props, { expose: __expose, emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const dataFormRef = ref();
		const visible = ref(false);
		const loading = ref(false);
		const disableTaskSelect = ref(false);
		const readonly = ref(false);
		const currentDayTotal = ref(0);
		const currentWorkHours = ref(0);
		// é¡¹ç® â è®¡å â ä»»å¡ çº§èæ°æ®
		const projectList = ref([]);
		const planList = computed(() => {
			const p = projectList.value.find((x) => String(x.id) === String(form.projectId));
			return p?.plans || [];
		});
		const taskOptions = computed(() => {
			const pl = planList.value.find((x) => String(x.id) === String(form.planId));
			return pl?.tasks || [];
		});
		const onProjectChange = () => {
			form.planId = undefined;
			form.wbsTaskId = undefined;
		};
		const onPlanChange = () => {
			form.wbsTaskId = undefined;
		};
		// ä»»å¡ä¸æææ¡: ä»»å¡å (å·²å¡« x/y)
		const taskLabel = (task) => {
			if (task.filledHours != null || task.planDuration != null) {
				return `${task.taskName} (å·²å¡«${task.filledHours ?? 0}/${task.planDuration ?? "-"})`;
			}
			return task.taskName;
		};
		const form = reactive({
			id: "",
			projectId: undefined,
			planId: undefined,
			wbsTaskId: undefined,
			workDate: "",
			workHours: undefined,
			workDesc: "",
			deliverable: "",
			completion: 0,
			confirmFlag: "0"
		});
		// å½åéä¸­ä»»å¡ (å«è®¡åå¼å§/å®ææ¶é´)
		const selectedTask = computed(() => taskOptions.value.find((x) => String(x.id) === String(form.wbsTaskId)));
		// æ¥æå½ä¸åä¸ºå½å¤©é¶ç¹ (å¼å®¹ YYYY-MM-DD / YYYY-MM-DD HH:mm:ss ç­æ ¼å¼)
		const toDayStart = (val) => {
			if (!val) return null;
			const d = new Date(String(val).replace(/-/g, "/").replace(/T.*$/, "").slice(0, 10));
			if (isNaN(d.getTime())) return null;
			d.setHours(0, 0, 0, 0);
			return d;
		};
		// ä»å½ä»å¤© > è®¡åç»ææ¶é´è§ä¸ºè¶æå»¶æ (çº¢ç¯), å¶ä½ä¸ºæ­£å¸¸ (ç»¿ç¯)
		const isDelayed = computed(() => {
			if (!selectedTask.value) return false;
			const end = toDayStart(selectedTask.value.endDate);
			if (!end) return false;
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			return today.getTime() > end.getTime();
		});
		const dataRules = reactive({
			projectId: [{
				required: true,
				message: t("timesheet.selectProjectTip"),
				trigger: "change"
			}],
			planId: [{
				required: true,
				message: t("timesheet.selectPlanTip"),
				trigger: "change"
			}],
			wbsTaskId: [{
				required: true,
				message: t("timesheet.selectTaskTip"),
				trigger: "change"
			}],
			workDate: [{
				required: true,
				message: t("timesheet.workDateRequired"),
				trigger: "change"
			}],
			workHours: [{
				required: true,
				message: t("timesheet.workHoursRequired"),
				trigger: "change"
			}],
			workDesc: [{
				required: true,
				message: t("timesheet.workDescRequired"),
				trigger: "blur"
			}]
		});
		// æè¿å¡«æ¥å¤©æ° (ç³»ç»åæ° PJT_TIMESHEET_BACKFILL_DAYS æ§å¶ï¼å«å½å¤©å± backfillDays å¤©)
		// åå§å¼ä½¿ç¨ DEFAULT_BACKFILL_DAYS ä½ä¸ºå è½½å fallbackï¼onMounted æ¶ç«å³ä»åç«¯å è½½çå®å¼
		const backfillDays = ref(DEFAULT_BACKFILL_DAYS);
		// ç»ä»¶æè½½æ¶ç«å³å è½½ç³»ç»åæ°ï¼ä¿è¯ disabledDate ä¸æ°æ®åºä¸è´
		onMounted(() => {
			loadBackfillDays().then((v) => backfillDays.value = v);
		});
		// ä»åè®¸å¡«æ¥ä»å¤©åå¾å (backfillDays-1) å¤©å
		const disabledDate = (date) => {
			const today = new Date();
			today.setHours(23, 59, 59, 999);
			const min = new Date();
			min.setDate(min.getDate() - (backfillDays.value - 1));
			min.setHours(0, 0, 0, 0);
			return date.getTime() > today.getTime() || date.getTime() < min.getTime();
		};
		const openDialog = async (row, preset) => {
			visible.value = true;
			loading.value = true;
			readonly.value = false;
			disableTaskSelect.value = preset?.disableTaskSelect || false;
			currentDayTotal.value = preset?.dayTotal ?? 0;
			currentWorkHours.value = 0;
			form.id = "";
			form.projectId = undefined;
			form.planId = undefined;
			form.wbsTaskId = preset?.wbsTaskId || undefined;
			form.workDate = preset?.workDate || "";
			form.workHours = undefined;
			form.workDesc = "";
			form.confirmFlag = "0";
			nextTick(() => {
				dataFormRef.value?.clearValidate();
			});
			try {
				// çº§èæ°æ®
				const opts = await timesheetFillOptions();
				projectList.value = opts.data || [];
				// ç¼è¾/é¢ç½®ä»»å¡: åæ¾é¡¹ç®/è®¡å/ä»»å¡
				const taskId = form.wbsTaskId || (row && row.id ? row.wbsTaskId : undefined);
				if (taskId) {
					const { data: task } = await timesheetTaskDetails(taskId);
					if (task) {
						form.projectId = task.projectId;
						form.planId = task.planId;
						form.wbsTaskId = task.id;
						// åå²å·²å¡«ä»»å¡å¯è½å·²å³é­/ä¸å¨å¯å¡«æ¥çªå£ï¼éè¡¥åè¿çº§èä¸æä¾¿äºåæ¾
						if (!taskOptions.value.some((x) => String(x.id) === String(task.id))) {
							appendTaskToOptions(task);
						}
					}
				}
				if (row && row.id) {
					form.id = row.id;
					form.workDate = row.workDate;
					form.workHours = row.workHours;
					form.workDesc = row.workDesc;
					form.confirmFlag = row.confirmFlag;
					currentWorkHours.value = Number(row.workHours || 0);
					// ä»èç¨¿/å·²é©³åå¯ç¼è¾ï¼å¶ä½ç¶æåªè¯»
					readonly.value = row.status && !["DRAFT", "REJECTED"].includes(row.status);
				}
			} finally {
				loading.value = false;
			}
		};
		// å°ä¸å¨çº§èéé¡¹ä¸­çä»»å¡è¡¥åå°å¯¹åºé¡¹ç®/è®¡åä¸ (ç¼è¾åå²å·²å¡«æ¥è®°å½æ¶)
		const appendTaskToOptions = (task) => {
			const pIdx = projectList.value.findIndex((p) => String(p.id) === String(task.projectId));
			// é¡¹ç®ä¸å¨çº§èåè¡¨ä¸­ (å¦å·²éé¡¹ç®æå/é¡¹ç®å·²å³é­): ç´æ¥è¡¥åé¡¹ç®èç¹ï¼ä¿è¯ç¼è¾åæ¾
			if (pIdx === -1) {
				projectList.value.push({
					id: task.projectId,
					projectName: task.projectName || `${t("timesheet.projectName")}#${task.projectId}`,
					plans: [{
						id: task.planId,
						planName: task.planName || "æªææ",
						tasks: [task]
					}]
				});
				return;
			}
			const project = projectList.value[pIdx];
			const plIdx = (project.plans || []).findIndex((pl) => String(pl.id) === String(task.planId));
			if (plIdx === -1) {
				project.plans = [...project.plans || [], {
					id: task.planId,
					planName: task.planName || "æªææ",
					tasks: [task]
				}];
			} else {
				project.plans[plIdx] = {
					...project.plans[plIdx],
					tasks: [...project.plans[plIdx].tasks || [], task]
				};
			}
		};
		/**
		* æ ¡éªå¹¶ä¿å­å·¥æ¶è®°å½
		* @param submitAfter ä¿å­æååæ¯å¦ç´æ¥æäº¤å®¡æ¹
		*/
		const saveAndMaybeSubmit = async (submitAfter) => {
			if (loading.value) return;
			const isNew = !form.id;
			const valid = await dataFormRef.value.validate().catch(() => {});
			if (!valid) return;
			// åæ¥å·¥æ¶è¶è¿ 16 å°æ¶éäºæ¬¡ç¡®è®¤
			if (form.workHours > 16 && form.confirmFlag !== "1") {
				try {
					await useMessageBox().confirm(t("timesheet.confirmOver16"));
					form.confirmFlag = "1";
				} catch {
					form.confirmFlag = "0";
					return;
				}
			}
			// å½å¤©ææä»»å¡æ»å·¥æ¶ä¸å¾è¶è¿24å°æ¶
			const newDayTotal = currentDayTotal.value - currentWorkHours.value + Number(form.workHours || 0);
			if (newDayTotal > 24) {
				const maxAllowed = Math.max(24 - currentDayTotal.value + currentWorkHours.value, .5);
				useMessage().warning(t("timesheet.dayTotalOver24", { date: form.workDate }));
				form.workHours = Math.round(maxAllowed * 10) / 10;
				form.confirmFlag = "0";
				return;
			}
			loading.value = true;
			try {
				// åç«¯ä»æ¥æ¶ wbsTaskIdï¼çº§èéæ©çé¡¹ç®/è®¡åä¸åä¸æäº¤
				const payload = { ...form };
				delete payload.projectId;
				delete payload.planId;
				// æ°å¢æ¥å£è¿åæ°è®°å½IDï¼ç¨äºä¿å­åç´æ¥æäº¤å®¡æ¹
				let recordId = form.id;
				if (isNew) {
					const { data } = await timesheetAdd(payload);
					recordId = data;
				} else {
					await timesheetEdit(payload);
				}
				if (submitAfter) {
					await timesheetSubmit({ timesheetIds: [recordId] });
					useMessage().success(t("timesheet.confirmAndSubmitSuccess"));
				} else {
					useMessage().success(t(isNew ? "common.addSuccessText" : "common.editSuccessText"));
				}
				visible.value = false;
				emit("refresh");
			} catch (err) {
				useMessage().error(err.msg);
			} finally {
				loading.value = false;
			}
		};
		// ä¿å­
		const onSubmit = () => saveAndMaybeSubmit(false);
		// ç¡®è®¤å¹¶ç´æ¥æäº¤å®¡æ¹
		const onConfirmAndSubmit = () => saveAndMaybeSubmit(true);
		__expose({ openDialog });
		const __returned__ = {
			emit,
			t,
			dataFormRef,
			visible,
			loading,
			disableTaskSelect,
			readonly,
			currentDayTotal,
			currentWorkHours,
			projectList,
			planList,
			taskOptions,
			onProjectChange,
			onPlanChange,
			taskLabel,
			form,
			selectedTask,
			toDayStart,
			isDelayed,
			dataRules,
			backfillDays,
			disabledDate,
			openDialog,
			appendTaskToOptions,
			saveAndMaybeSubmit,
			onSubmit,
			onConfirmAndSubmit
		};
		Object.defineProperty(__returned__, "__isScriptSetup", {
			enumerable: false,
			value: true
		});
		return __returned__;
	}
});
import { createCommentVNode as _createCommentVNode, renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, resolveComponent as _resolveComponent, createBlock as _createBlock, withCtx as _withCtx, createVNode as _createVNode, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, normalizeClass as _normalizeClass, resolveDirective as _resolveDirective, withDirectives as _withDirectives, createTextVNode as _createTextVNode } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const _hoisted_1 = { class: "delay-text" };
const _hoisted_2 = { class: "dialog-footer" };
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
	const _component_el_option = _resolveComponent("el-option");
	const _component_el_select = _resolveComponent("el-select");
	const _component_el_form_item = _resolveComponent("el-form-item");
	const _component_el_col = _resolveComponent("el-col");
	const _component_el_row = _resolveComponent("el-row");
	const _component_el_date_picker = _resolveComponent("el-date-picker");
	const _component_el_input_number = _resolveComponent("el-input-number");
	const _component_el_input = _resolveComponent("el-input");
	const _component_el_form = _resolveComponent("el-form");
	const _component_el_button = _resolveComponent("el-button");
	const _component_el_dialog = _resolveComponent("el-dialog");
	const _directive_loading = _resolveDirective("loading");
	return _openBlock(), _createBlock(_component_el_dialog, {
		"close-on-click-modal": false,
		title: $setup.readonly ? $setup.t("common.viewBtn") : $setup.form.id ? $setup.t("common.editBtn") : $setup.t("common.addBtn"),
		draggable: "",
		modelValue: $setup.visible,
		"onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => $setup.visible = $event),
		"destroy-on-close": true,
		width: "620px"
	}, {
		footer: _withCtx(() => [_createElementVNode("span", _hoisted_2, [
			_createVNode(_component_el_button, { onClick: _cache[6] || (_cache[6] = ($event) => $setup.visible = false) }, {
				default: _withCtx(() => [_createTextVNode(
					_toDisplayString($setup.t("common.cancelButtonText")),
					1
					/* TEXT */
				)]),
				_: 1
			}),
			_createCommentVNode(" <el-button v-if=\"!readonly\" @click=\"onSubmit\" type=\"primary\" :disabled=\"loading\">{{ t('common.confirmButtonText') }}</el-button> "),
			!$setup.readonly ? (_openBlock(), _createBlock(_component_el_button, {
				key: 0,
				onClick: $setup.onConfirmAndSubmit,
				type: "success",
				disabled: $setup.loading
			}, {
				default: _withCtx(() => [_createTextVNode(
					_toDisplayString($setup.t("timesheet.confirmAndSubmit")),
					1
					/* TEXT */
				)]),
				_: 1
			}, 8, ["disabled"])) : _createCommentVNode("v-if", true)
		])]),
		default: _withCtx(() => [_withDirectives((_openBlock(), _createBlock(_component_el_form, {
			model: $setup.form,
			rules: $setup.dataRules,
			"label-width": "110px",
			ref: "dataFormRef"
		}, {
			default: _withCtx(() => [
				_createCommentVNode(" é¡¹ç® â è®¡å â ä»»å¡ ä¸çº§çº§è (ç¼è¾/ä»»å¡è¡éæ©æ¶ç¦æ­¢ä¿®æ¹) "),
				_createVNode(_component_el_form_item, {
					label: $setup.t("timesheet.projectName"),
					prop: "projectId"
				}, {
					default: _withCtx(() => [_createVNode(_component_el_select, {
						filterable: "",
						disabled: $setup.readonly || !!$setup.form.id || $setup.disableTaskSelect,
						placeholder: $setup.t("timesheet.selectProjectTip"),
						modelValue: $setup.form.projectId,
						"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.form.projectId = $event),
						style: { "width": "100%" },
						onChange: $setup.onProjectChange
					}, {
						default: _withCtx(() => [(_openBlock(true), _createElementBlock(
							_Fragment,
							null,
							_renderList($setup.projectList, (p) => {
								return _openBlock(), _createBlock(_component_el_option, {
									key: p.id,
									label: p.projectName,
									value: p.id
								}, null, 8, ["label", "value"]);
							}),
							128
							/* KEYED_FRAGMENT */
						))]),
						_: 1
					}, 8, [
						"disabled",
						"placeholder",
						"modelValue"
					])]),
					_: 1
				}, 8, ["label"]),
				_createVNode(_component_el_form_item, {
					label: $setup.t("timesheet.plan"),
					prop: "planId"
				}, {
					default: _withCtx(() => [_createVNode(_component_el_select, {
						filterable: "",
						disabled: $setup.readonly || !$setup.form.projectId || !!$setup.form.id || $setup.disableTaskSelect,
						placeholder: $setup.t("timesheet.selectPlanTip"),
						modelValue: $setup.form.planId,
						"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.form.planId = $event),
						style: { "width": "100%" },
						onChange: $setup.onPlanChange
					}, {
						default: _withCtx(() => [(_openBlock(true), _createElementBlock(
							_Fragment,
							null,
							_renderList($setup.planList, (pl) => {
								return _openBlock(), _createBlock(_component_el_option, {
									key: pl.id,
									label: pl.planName,
									value: pl.id
								}, null, 8, ["label", "value"]);
							}),
							128
							/* KEYED_FRAGMENT */
						))]),
						_: 1
					}, 8, [
						"disabled",
						"placeholder",
						"modelValue"
					])]),
					_: 1
				}, 8, ["label"]),
				_createVNode(_component_el_form_item, {
					label: $setup.t("timesheet.wbsTask"),
					prop: "wbsTaskId"
				}, {
					default: _withCtx(() => [_createVNode(_component_el_select, {
						filterable: "",
						disabled: $setup.readonly || !$setup.form.planId || !!$setup.form.id || $setup.disableTaskSelect,
						placeholder: $setup.t("timesheet.selectTaskTip"),
						modelValue: $setup.form.wbsTaskId,
						"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $setup.form.wbsTaskId = $event),
						style: { "width": "100%" }
					}, {
						default: _withCtx(() => [(_openBlock(true), _createElementBlock(
							_Fragment,
							null,
							_renderList($setup.taskOptions, (task) => {
								return _openBlock(), _createBlock(_component_el_option, {
									key: task.id,
									label: $setup.taskLabel(task),
									value: task.id
								}, null, 8, ["label", "value"]);
							}),
							128
							/* KEYED_FRAGMENT */
						))]),
						_: 1
					}, 8, [
						"disabled",
						"placeholder",
						"modelValue"
					])]),
					_: 1
				}, 8, ["label"]),
				_createCommentVNode(" ä»»å¡è®¡åæ¶é´ (åªè¯»åæ¾) + å»¶ææ¥è­¦ç¯ "),
				$setup.selectedTask ? (_openBlock(), _createBlock(_component_el_row, {
					key: 0,
					gutter: 20
				}, {
					default: _withCtx(() => [_createVNode(_component_el_col, {
						span: 12,
						class: "mb20"
					}, {
						default: _withCtx(() => [_createVNode(_component_el_form_item, { label: $setup.t("timesheet.planStartDate") }, {
							default: _withCtx(() => [_createElementVNode(
								"span",
								null,
								_toDisplayString($setup.selectedTask.startDate || "-"),
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["label"])]),
						_: 1
					}), _createVNode(_component_el_col, {
						span: 12,
						class: "mb20"
					}, {
						default: _withCtx(() => [_createVNode(_component_el_form_item, { label: $setup.t("timesheet.planEndDate") }, {
							default: _withCtx(() => [_createElementVNode(
								"span",
								null,
								_toDisplayString($setup.selectedTask.endDate || "-"),
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["label"])]),
						_: 1
					})]),
					_: 1
				})) : _createCommentVNode("v-if", true),
				$setup.selectedTask && ($setup.selectedTask.startDate || $setup.selectedTask.endDate) ? (_openBlock(), _createBlock(_component_el_form_item, {
					key: 1,
					label: $setup.t("timesheet.delayStatus")
				}, {
					default: _withCtx(() => [_createElementVNode(
						"span",
						{ class: _normalizeClass(["delay-light", $setup.isDelayed ? "is-delayed" : "is-normal"]) },
						null,
						2
						/* CLASS */
					), _createElementVNode(
						"span",
						_hoisted_1,
						_toDisplayString($setup.isDelayed ? $setup.t("timesheet.delayed") : $setup.t("timesheet.onSchedule")),
						1
						/* TEXT */
					)]),
					_: 1
				}, 8, ["label"])) : _createCommentVNode("v-if", true),
				_createVNode(_component_el_row, { gutter: 20 }, {
					default: _withCtx(() => [_createVNode(_component_el_col, {
						span: 12,
						class: "mb20"
					}, {
						default: _withCtx(() => [_createVNode(_component_el_form_item, {
							label: $setup.t("timesheet.workDate"),
							prop: "workDate"
						}, {
							default: _withCtx(() => [_createVNode(_component_el_date_picker, {
								disabled: $setup.readonly,
								"disabled-date": $setup.disabledDate,
								placeholder: $setup.t("timesheet.inputWorkDateTip"),
								style: { "width": "100%" },
								type: "date",
								"value-format": "YYYY-MM-DD",
								modelValue: $setup.form.workDate,
								"onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $setup.form.workDate = $event)
							}, null, 8, [
								"disabled",
								"placeholder",
								"modelValue"
							])]),
							_: 1
						}, 8, ["label"])]),
						_: 1
					}), _createVNode(_component_el_col, {
						span: 12,
						class: "mb20"
					}, {
						default: _withCtx(() => [_createVNode(_component_el_form_item, {
							label: $setup.t("timesheet.workHours"),
							prop: "workHours"
						}, {
							default: _withCtx(() => [_createVNode(_component_el_input_number, {
								disabled: $setup.readonly,
								max: 24,
								min: .5,
								precision: 1,
								step: .5,
								placeholder: $setup.t("timesheet.inputWorkHoursTip"),
								style: { "width": "100%" },
								modelValue: $setup.form.workHours,
								"onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => $setup.form.workHours = $event)
							}, null, 8, [
								"disabled",
								"placeholder",
								"modelValue"
							])]),
							_: 1
						}, 8, ["label"])]),
						_: 1
					})]),
					_: 1
				}),
				_createVNode(_component_el_form_item, {
					label: $setup.t("timesheet.workDesc"),
					prop: "workDesc"
				}, {
					default: _withCtx(() => [_createVNode(_component_el_input, {
						disabled: $setup.readonly,
						placeholder: $setup.t("timesheet.inputWorkDescTip"),
						rows: 3,
						maxlength: "500",
						"show-word-limit": "",
						type: "textarea",
						modelValue: $setup.form.workDesc,
						"onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => $setup.form.workDesc = $event)
					}, null, 8, [
						"disabled",
						"placeholder",
						"modelValue"
					])]),
					_: 1
				}, 8, ["label"])
			]),
			_: 1
		}, 8, ["model", "rules"])), [[_directive_loading, $setup.loading]])]),
		_: 1
	}, 8, ["title", "modelValue"]);
}
import "/src/views/project/timesheet/form.vue?vue&type=style&index=0&scoped=d465e591&lang.css";
_sfc_main.__hmrId = "d465e591";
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
export default /*#__PURE__*/ _export_sfc(_sfc_main, [
	["render", _sfc_render],
	["__scopeId", "data-v-d465e591"],
	["__file", "D:/pigx-project/refactor-ui/src/views/project/timesheet/form.vue"]
]);

//# sourceMappingURL=data:application/json;base64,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LGFBUUE7TUFQQTtNQUNBO01BQ0E7a0JBQ0E7bUVBQUE7TUFDQTs7OEJBRUE7T0FBQTtPQUFBO09BQUE7NkJBQUE7U0FBQTtTQUFBO1NBQUE7Ozs7Ozs7Ozs7Ozs7O0lBR0E7SUFDQSxrREFXQTs7S0FYQTs7NkJBS0EsQ0FKQSxhQUlBO01BSkE7TUFBQTs7OEJBR0EsQ0FGQSxhQUVBLDJCQUZBOytCQUNBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUE7Ozs7U0FHQSxhQUlBO01BSkE7TUFBQTs7OEJBR0EsQ0FGQSxhQUVBLDJCQUZBOytCQUNBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUE7Ozs7Ozs7SUFJQSxvSEFHQTs7S0FIQTs7NkJBQ0E7TUFBQTtNQUFBOzs7O1FBQ0E7TUFBQTtNQUFBO01BQUE7TUFBQTs7S0FBQTs7O0lBRUEsYUE0QkEscUJBNUJBOzZCQWFBLENBWkEsYUFZQTtNQVpBO01BQUE7OzhCQVdBLENBVkEsYUFVQTtPQVZBO09BQUE7OytCQVNBLENBUkEsYUFRQTtRQVBBO1FBQ0E7UUFDQTtRQUNBO1FBQ0E7UUFDQTtvQkFDQTtxRUFBQTs7Ozs7Ozs7O1NBSUEsYUFhQTtNQWJBO01BQUE7OzhCQVlBLENBWEEsYUFXQTtPQVhBO09BQUE7OytCQVVBLENBVEEsYUFTQTtRQVJBO1FBQ0E7UUFDQTtRQUNBO1FBQ0E7UUFDQTtRQUNBO29CQUNBO3FFQUFBOzs7Ozs7Ozs7Ozs7SUFLQSxhQVVBO0tBVkE7S0FBQTs7NkJBU0EsQ0FSQSxhQVFBO01BUEE7TUFDQTtNQUNBO01BQ0E7TUFDQTtNQUNBO2tCQUNBO21FQUFBOzs7Ozs7Ozs7O29EQTNGQSIsIm5hbWVzIjpbXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZXMiOlsiZm9ybS52dWUiXSwic291cmNlc0NvbnRlbnQiOlsiPHRlbXBsYXRlPlxyXG5cdDxlbC1kaWFsb2dcclxuXHRcdDpjbG9zZS1vbi1jbGljay1tb2RhbD1cImZhbHNlXCJcclxuXHRcdDp0aXRsZT1cInJlYWRvbmx5ID8gdCgnY29tbW9uLnZpZXdCdG4nKSA6IGZvcm0uaWQgPyB0KCdjb21tb24uZWRpdEJ0bicpIDogdCgnY29tbW9uLmFkZEJ0bicpXCJcclxuXHRcdGRyYWdnYWJsZVxyXG5cdFx0di1tb2RlbD1cInZpc2libGVcIlxyXG5cdFx0OmRlc3Ryb3ktb24tY2xvc2U9XCJ0cnVlXCJcclxuXHRcdHdpZHRoPVwiNjIwcHhcIlxyXG5cdD5cclxuXHRcdDxlbC1mb3JtIDptb2RlbD1cImZvcm1cIiA6cnVsZXM9XCJkYXRhUnVsZXNcIiBsYWJlbC13aWR0aD1cIjExMHB4XCIgcmVmPVwiZGF0YUZvcm1SZWZcIiB2LWxvYWRpbmc9XCJsb2FkaW5nXCI+XHJcblx0XHRcdDwhLS0g6aG555uuIOKGkiDorqHliJIg4oaSIOS7u+WKoSDkuInnuqfnuqfogZQgKOe8lui+kS/ku7vliqHooYzpgInmi6nml7bnpoHmraLkv67mlLkpIC0tPlxyXG5cdFx0XHQ8ZWwtZm9ybS1pdGVtIDpsYWJlbD1cInQoJ3RpbWVzaGVldC5wcm9qZWN0TmFtZScpXCIgcHJvcD1cInByb2plY3RJZFwiPlxyXG5cdFx0XHRcdDxlbC1zZWxlY3RcclxuXHRcdFx0XHRcdGZpbHRlcmFibGVcclxuXHRcdFx0XHRcdDpkaXNhYmxlZD1cInJlYWRvbmx5IHx8ICEhZm9ybS5pZCB8fCBkaXNhYmxlVGFza1NlbGVjdFwiXHJcblx0XHRcdFx0XHQ6cGxhY2Vob2xkZXI9XCJ0KCd0aW1lc2hlZXQuc2VsZWN0UHJvamVjdFRpcCcpXCJcclxuXHRcdFx0XHRcdHYtbW9kZWw9XCJmb3JtLnByb2plY3RJZFwiXHJcblx0XHRcdFx0XHRzdHlsZT1cIndpZHRoOiAxMDAlXCJcclxuXHRcdFx0XHRcdEBjaGFuZ2U9XCJvblByb2plY3RDaGFuZ2VcIlxyXG5cdFx0XHRcdD5cclxuXHRcdFx0XHRcdDxlbC1vcHRpb24gOmtleT1cInAuaWRcIiA6bGFiZWw9XCJwLnByb2plY3ROYW1lXCIgOnZhbHVlPVwicC5pZFwiIHYtZm9yPVwicCBpbiBwcm9qZWN0TGlzdFwiIC8+XHJcblx0XHRcdFx0PC9lbC1zZWxlY3Q+XHJcblx0XHRcdDwvZWwtZm9ybS1pdGVtPlxyXG5cdFx0XHQ8ZWwtZm9ybS1pdGVtIDpsYWJlbD1cInQoJ3RpbWVzaGVldC5wbGFuJylcIiBwcm9wPVwicGxhbklkXCI+XHJcblx0XHRcdFx0PGVsLXNlbGVjdFxyXG5cdFx0XHRcdFx0ZmlsdGVyYWJsZVxyXG5cdFx0XHRcdFx0OmRpc2FibGVkPVwicmVhZG9ubHkgfHwgIWZvcm0ucHJvamVjdElkIHx8ICEhZm9ybS5pZCB8fCBkaXNhYmxlVGFza1NlbGVjdFwiXHJcblx0XHRcdFx0XHQ6cGxhY2Vob2xkZXI9XCJ0KCd0aW1lc2hlZXQuc2VsZWN0UGxhblRpcCcpXCJcclxuXHRcdFx0XHRcdHYtbW9kZWw9XCJmb3JtLnBsYW5JZFwiXHJcblx0XHRcdFx0XHRzdHlsZT1cIndpZHRoOiAxMDAlXCJcclxuXHRcdFx0XHRcdEBjaGFuZ2U9XCJvblBsYW5DaGFuZ2VcIlxyXG5cdFx0XHRcdD5cclxuXHRcdFx0XHRcdDxlbC1vcHRpb24gOmtleT1cInBsLmlkXCIgOmxhYmVsPVwicGwucGxhbk5hbWVcIiA6dmFsdWU9XCJwbC5pZFwiIHYtZm9yPVwicGwgaW4gcGxhbkxpc3RcIiAvPlxyXG5cdFx0XHRcdDwvZWwtc2VsZWN0PlxyXG5cdFx0XHQ8L2VsLWZvcm0taXRlbT5cclxuXHRcdFx0PGVsLWZvcm0taXRlbSA6bGFiZWw9XCJ0KCd0aW1lc2hlZXQud2JzVGFzaycpXCIgcHJvcD1cIndic1Rhc2tJZFwiPlxyXG5cdFx0XHRcdDxlbC1zZWxlY3RcclxuXHRcdFx0XHRcdGZpbHRlcmFibGVcclxuXHRcdFx0XHRcdDpkaXNhYmxlZD1cInJlYWRvbmx5IHx8ICFmb3JtLnBsYW5JZCB8fCAhIWZvcm0uaWQgfHwgZGlzYWJsZVRhc2tTZWxlY3RcIlxyXG5cdFx0XHRcdFx0OnBsYWNlaG9sZGVyPVwidCgndGltZXNoZWV0LnNlbGVjdFRhc2tUaXAnKVwiXHJcblx0XHRcdFx0XHR2LW1vZGVsPVwiZm9ybS53YnNUYXNrSWRcIlxyXG5cdFx0XHRcdFx0c3R5bGU9XCJ3aWR0aDogMTAwJVwiXHJcblx0XHRcdFx0PlxyXG5cdFx0XHRcdFx0PGVsLW9wdGlvbiA6a2V5PVwidGFzay5pZFwiIDpsYWJlbD1cInRhc2tMYWJlbCh0YXNrKVwiIDp2YWx1ZT1cInRhc2suaWRcIiB2LWZvcj1cInRhc2sgaW4gdGFza09wdGlvbnNcIiAvPlxyXG5cdFx0XHRcdDwvZWwtc2VsZWN0PlxyXG5cdFx0XHQ8L2VsLWZvcm0taXRlbT5cclxuXHRcdFx0PCEtLSDku7vliqHorqHliJLml7bpl7QgKOWPquivu+WbnuaYvikgKyDlu7bmnJ/miqXorabnga8gLS0+XHJcblx0XHRcdDxlbC1yb3cgOmd1dHRlcj1cIjIwXCIgdi1pZj1cInNlbGVjdGVkVGFza1wiPlxyXG5cdFx0XHRcdDxlbC1jb2wgOnNwYW49XCIxMlwiIGNsYXNzPVwibWIyMFwiPlxyXG5cdFx0XHRcdFx0PGVsLWZvcm0taXRlbSA6bGFiZWw9XCJ0KCd0aW1lc2hlZXQucGxhblN0YXJ0RGF0ZScpXCI+XHJcblx0XHRcdFx0XHRcdDxzcGFuPnt7IHNlbGVjdGVkVGFzay5zdGFydERhdGUgfHwgJy0nIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0PC9lbC1mb3JtLWl0ZW0+XHJcblx0XHRcdFx0PC9lbC1jb2w+XHJcblx0XHRcdFx0PGVsLWNvbCA6c3Bhbj1cIjEyXCIgY2xhc3M9XCJtYjIwXCI+XHJcblx0XHRcdFx0XHQ8ZWwtZm9ybS1pdGVtIDpsYWJlbD1cInQoJ3RpbWVzaGVldC5wbGFuRW5kRGF0ZScpXCI+XHJcblx0XHRcdFx0XHRcdDxzcGFuPnt7IHNlbGVjdGVkVGFzay5lbmREYXRlIHx8ICctJyB9fTwvc3Bhbj5cclxuXHRcdFx0XHRcdDwvZWwtZm9ybS1pdGVtPlxyXG5cdFx0XHRcdDwvZWwtY29sPlxyXG5cdFx0XHQ8L2VsLXJvdz5cclxuXHRcdFx0PGVsLWZvcm0taXRlbSA6bGFiZWw9XCJ0KCd0aW1lc2hlZXQuZGVsYXlTdGF0dXMnKVwiIHYtaWY9XCJzZWxlY3RlZFRhc2sgJiYgKHNlbGVjdGVkVGFzay5zdGFydERhdGUgfHwgc2VsZWN0ZWRUYXNrLmVuZERhdGUpXCI+XHJcblx0XHRcdFx0PHNwYW4gY2xhc3M9XCJkZWxheS1saWdodFwiIDpjbGFzcz1cImlzRGVsYXllZCA/ICdpcy1kZWxheWVkJyA6ICdpcy1ub3JtYWwnXCI+PC9zcGFuPlxyXG5cdFx0XHRcdDxzcGFuIGNsYXNzPVwiZGVsYXktdGV4dFwiPnt7IGlzRGVsYXllZCA/IHQoJ3RpbWVzaGVldC5kZWxheWVkJykgOiB0KCd0aW1lc2hlZXQub25TY2hlZHVsZScpIH19PC9zcGFuPlxyXG5cdFx0XHQ8L2VsLWZvcm0taXRlbT5cclxuXHRcdFx0PGVsLXJvdyA6Z3V0dGVyPVwiMjBcIj5cclxuXHRcdFx0XHQ8ZWwtY29sIDpzcGFuPVwiMTJcIiBjbGFzcz1cIm1iMjBcIj5cclxuXHRcdFx0XHRcdDxlbC1mb3JtLWl0ZW0gOmxhYmVsPVwidCgndGltZXNoZWV0LndvcmtEYXRlJylcIiBwcm9wPVwid29ya0RhdGVcIj5cclxuXHRcdFx0XHRcdFx0PGVsLWRhdGUtcGlja2VyXHJcblx0XHRcdFx0XHRcdFx0OmRpc2FibGVkPVwicmVhZG9ubHlcIlxyXG5cdFx0XHRcdFx0XHRcdDpkaXNhYmxlZC1kYXRlPVwiZGlzYWJsZWREYXRlXCJcclxuXHRcdFx0XHRcdFx0XHQ6cGxhY2Vob2xkZXI9XCJ0KCd0aW1lc2hlZXQuaW5wdXRXb3JrRGF0ZVRpcCcpXCJcclxuXHRcdFx0XHRcdFx0XHRzdHlsZT1cIndpZHRoOiAxMDAlXCJcclxuXHRcdFx0XHRcdFx0XHR0eXBlPVwiZGF0ZVwiXHJcblx0XHRcdFx0XHRcdFx0dmFsdWUtZm9ybWF0PVwiWVlZWS1NTS1ERFwiXHJcblx0XHRcdFx0XHRcdFx0di1tb2RlbD1cImZvcm0ud29ya0RhdGVcIlxyXG5cdFx0XHRcdFx0XHQvPlxyXG5cdFx0XHRcdFx0PC9lbC1mb3JtLWl0ZW0+XHJcblx0XHRcdFx0PC9lbC1jb2w+XHJcblx0XHRcdFx0PGVsLWNvbCA6c3Bhbj1cIjEyXCIgY2xhc3M9XCJtYjIwXCI+XHJcblx0XHRcdFx0XHQ8ZWwtZm9ybS1pdGVtIDpsYWJlbD1cInQoJ3RpbWVzaGVldC53b3JrSG91cnMnKVwiIHByb3A9XCJ3b3JrSG91cnNcIj5cclxuXHRcdFx0XHRcdFx0PGVsLWlucHV0LW51bWJlclxyXG5cdFx0XHRcdFx0XHRcdDpkaXNhYmxlZD1cInJlYWRvbmx5XCJcclxuXHRcdFx0XHRcdFx0XHQ6bWF4PVwiMjRcIlxyXG5cdFx0XHRcdFx0XHRcdDptaW49XCIwLjVcIlxyXG5cdFx0XHRcdFx0XHRcdDpwcmVjaXNpb249XCIxXCJcclxuXHRcdFx0XHRcdFx0XHQ6c3RlcD1cIjAuNVwiXHJcblx0XHRcdFx0XHRcdFx0OnBsYWNlaG9sZGVyPVwidCgndGltZXNoZWV0LmlucHV0V29ya0hvdXJzVGlwJylcIlxyXG5cdFx0XHRcdFx0XHRcdHN0eWxlPVwid2lkdGg6IDEwMCVcIlxyXG5cdFx0XHRcdFx0XHRcdHYtbW9kZWw9XCJmb3JtLndvcmtIb3Vyc1wiXHJcblx0XHRcdFx0XHRcdC8+XHJcblx0XHRcdFx0XHQ8L2VsLWZvcm0taXRlbT5cclxuXHRcdFx0XHQ8L2VsLWNvbD5cclxuXHRcdFx0PC9lbC1yb3c+XHJcblx0XHRcdDxlbC1mb3JtLWl0ZW0gOmxhYmVsPVwidCgndGltZXNoZWV0LndvcmtEZXNjJylcIiBwcm9wPVwid29ya0Rlc2NcIj5cclxuXHRcdFx0XHQ8ZWwtaW5wdXRcclxuXHRcdFx0XHRcdDpkaXNhYmxlZD1cInJlYWRvbmx5XCJcclxuXHRcdFx0XHRcdDpwbGFjZWhvbGRlcj1cInQoJ3RpbWVzaGVldC5pbnB1dFdvcmtEZXNjVGlwJylcIlxyXG5cdFx0XHRcdFx0OnJvd3M9XCIzXCJcclxuXHRcdFx0XHRcdG1heGxlbmd0aD1cIjUwMFwiXHJcblx0XHRcdFx0XHRzaG93LXdvcmQtbGltaXRcclxuXHRcdFx0XHRcdHR5cGU9XCJ0ZXh0YXJlYVwiXHJcblx0XHRcdFx0XHR2LW1vZGVsPVwiZm9ybS53b3JrRGVzY1wiXHJcblx0XHRcdFx0Lz5cclxuXHRcdFx0PC9lbC1mb3JtLWl0ZW0+XHJcblx0XHQ8L2VsLWZvcm0+XHJcblx0XHQ8dGVtcGxhdGUgI2Zvb3Rlcj5cclxuXHRcdFx0PHNwYW4gY2xhc3M9XCJkaWFsb2ctZm9vdGVyXCI+XHJcblx0XHRcdFx0PGVsLWJ1dHRvbiBAY2xpY2s9XCJ2aXNpYmxlID0gZmFsc2VcIj57eyB0KCdjb21tb24uY2FuY2VsQnV0dG9uVGV4dCcpIH19PC9lbC1idXR0b24+XHJcblx0XHRcdFx0PCEtLSA8ZWwtYnV0dG9uIHYtaWY9XCIhcmVhZG9ubHlcIiBAY2xpY2s9XCJvblN1Ym1pdFwiIHR5cGU9XCJwcmltYXJ5XCIgOmRpc2FibGVkPVwibG9hZGluZ1wiPnt7IHQoJ2NvbW1vbi5jb25maXJtQnV0dG9uVGV4dCcpIH19PC9lbC1idXR0b24+IC0tPlxyXG5cdFx0XHRcdDxlbC1idXR0b24gdi1pZj1cIiFyZWFkb25seVwiIEBjbGljaz1cIm9uQ29uZmlybUFuZFN1Ym1pdFwiIHR5cGU9XCJzdWNjZXNzXCIgOmRpc2FibGVkPVwibG9hZGluZ1wiPlxyXG5cdFx0XHRcdFx0e3sgdCgndGltZXNoZWV0LmNvbmZpcm1BbmRTdWJtaXQnKSB9fVxyXG5cdFx0XHRcdDwvZWwtYnV0dG9uPlxyXG5cdFx0XHQ8L3NwYW4+XHJcblx0XHQ8L3RlbXBsYXRlPlxyXG5cdDwvZWwtZGlhbG9nPlxyXG48L3RlbXBsYXRlPlxyXG5cclxuPHNjcmlwdCBsYW5nPVwidHNcIiBuYW1lPVwiUHJqVGltZXNoZWV0RGlhbG9nXCIgc2V0dXA+XHJcbmltcG9ydCB7IHVzZU1lc3NhZ2UsIHVzZU1lc3NhZ2VCb3ggfSBmcm9tICcvQC9ob29rcy9tZXNzYWdlJztcclxuaW1wb3J0IHt0aW1lc2hlZXRBZGQsIHRpbWVzaGVldEVkaXQsIHRpbWVzaGVldFN1Ym1pdCwgbG9hZEJhY2tmaWxsRGF5cywgREVGQVVMVF9CQUNLRklMTF9EQVlTLCB0aW1lc2hlZXRGaWxsT3B0aW9ucywgdGltZXNoZWV0VGFza0RldGFpbHN9IGZyb20gJy9AL2FwaS9wcm9qZWN0L3RpbWVzaGVldCc7XHJcbmltcG9ydCB7IHVzZUkxOG4gfSBmcm9tICd2dWUtaTE4bic7XHJcblxyXG5jb25zdCBlbWl0ID0gZGVmaW5lRW1pdHMoWydyZWZyZXNoJ10pO1xyXG5cclxuY29uc3QgeyB0IH0gPSB1c2VJMThuKCk7XHJcblxyXG5jb25zdCBkYXRhRm9ybVJlZiA9IHJlZigpO1xyXG5jb25zdCB2aXNpYmxlID0gcmVmKGZhbHNlKTtcclxuY29uc3QgbG9hZGluZyA9IHJlZihmYWxzZSk7XHJcbmNvbnN0IGRpc2FibGVUYXNrU2VsZWN0ID0gcmVmKGZhbHNlKTtcclxuY29uc3QgcmVhZG9ubHkgPSByZWYoZmFsc2UpO1xyXG5jb25zdCBjdXJyZW50RGF5VG90YWwgPSByZWYoMCk7XHJcbmNvbnN0IGN1cnJlbnRXb3JrSG91cnMgPSByZWYoMCk7XHJcblxyXG4vLyDpobnnm64g4oaSIOiuoeWIkiDihpIg5Lu75YqhIOe6p+iBlOaVsOaNrlxyXG5jb25zdCBwcm9qZWN0TGlzdCA9IHJlZjxhbnlbXT4oW10pO1xyXG5jb25zdCBwbGFuTGlzdCA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCBwID0gcHJvamVjdExpc3QudmFsdWUuZmluZCgoeCkgPT4gU3RyaW5nKHguaWQpID09PSBTdHJpbmcoZm9ybS5wcm9qZWN0SWQpKTtcclxuXHRyZXR1cm4gcD8ucGxhbnMgfHwgW107XHJcbn0pO1xyXG5jb25zdCB0YXNrT3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCBwbCA9IHBsYW5MaXN0LnZhbHVlLmZpbmQoKHg6IGFueSkgPT4gU3RyaW5nKHguaWQpID09PSBTdHJpbmcoZm9ybS5wbGFuSWQpKTtcclxuXHRyZXR1cm4gcGw/LnRhc2tzIHx8IFtdO1xyXG59KTtcclxuXHJcbmNvbnN0IG9uUHJvamVjdENoYW5nZSA9ICgpID0+IHtcclxuXHRmb3JtLnBsYW5JZCA9IHVuZGVmaW5lZDtcclxuXHRmb3JtLndic1Rhc2tJZCA9IHVuZGVmaW5lZDtcclxufTtcclxuXHJcbmNvbnN0IG9uUGxhbkNoYW5nZSA9ICgpID0+IHtcclxuXHRmb3JtLndic1Rhc2tJZCA9IHVuZGVmaW5lZDtcclxufTtcclxuXHJcbi8vIOS7u+WKoeS4i+aLieaWh+ahiDog5Lu75Yqh5ZCNICjlt7LloasgeC95KVxyXG5jb25zdCB0YXNrTGFiZWwgPSAodGFzazogYW55KSA9PiB7XHJcblx0aWYgKHRhc2suZmlsbGVkSG91cnMgIT0gbnVsbCB8fCB0YXNrLnBsYW5EdXJhdGlvbiAhPSBudWxsKSB7XHJcblx0XHRyZXR1cm4gYCR7dGFzay50YXNrTmFtZX0gKOW3suWhqyR7dGFzay5maWxsZWRIb3VycyA/PyAwfS8ke3Rhc2sucGxhbkR1cmF0aW9uID8/ICctJ30pYDtcclxuXHR9XHJcblx0cmV0dXJuIHRhc2sudGFza05hbWU7XHJcbn07XHJcblxyXG5jb25zdCBmb3JtID0gcmVhY3RpdmU8YW55Pih7XHJcblx0aWQ6ICcnLFxyXG5cdHByb2plY3RJZDogdW5kZWZpbmVkLFxyXG5cdHBsYW5JZDogdW5kZWZpbmVkLFxyXG5cdHdic1Rhc2tJZDogdW5kZWZpbmVkLFxyXG5cdHdvcmtEYXRlOiAnJyxcclxuXHR3b3JrSG91cnM6IHVuZGVmaW5lZCxcclxuXHR3b3JrRGVzYzogJycsXHJcblx0ZGVsaXZlcmFibGU6ICcnLFxyXG5cdGNvbXBsZXRpb246IDAsXHJcblx0Y29uZmlybUZsYWc6ICcwJyxcclxufSk7XHJcblxyXG4vLyDlvZPliY3pgInkuK3ku7vliqEgKOWQq+iuoeWIkuW8gOWniy/lrozmiJDml7bpl7QpXHJcbmNvbnN0IHNlbGVjdGVkVGFzayA9IGNvbXB1dGVkKCgpID0+IHRhc2tPcHRpb25zLnZhbHVlLmZpbmQoKHg6IGFueSkgPT4gU3RyaW5nKHguaWQpID09PSBTdHJpbmcoZm9ybS53YnNUYXNrSWQpKSk7XHJcblxyXG4vLyDml6XmnJ/lvZLkuIDljJbkuLrlvZPlpKnpm7bngrkgKOWFvOWuuSBZWVlZLU1NLUREIC8gWVlZWS1NTS1ERCBISDptbTpzcyDnrYnmoLzlvI8pXHJcbmNvbnN0IHRvRGF5U3RhcnQgPSAodmFsOiBhbnkpOiBEYXRlIHwgbnVsbCA9PiB7XHJcblx0aWYgKCF2YWwpIHJldHVybiBudWxsO1xyXG5cdGNvbnN0IGQgPSBuZXcgRGF0ZShTdHJpbmcodmFsKS5yZXBsYWNlKC8tL2csICcvJykucmVwbGFjZSgvVC4qJC8sICcnKS5zbGljZSgwLCAxMCkpO1xyXG5cdGlmIChpc05hTihkLmdldFRpbWUoKSkpIHJldHVybiBudWxsO1xyXG5cdGQuc2V0SG91cnMoMCwgMCwgMCwgMCk7XHJcblx0cmV0dXJuIGQ7XHJcbn07XHJcblxyXG4vLyDku4XlvZPku4rlpKkgPiDorqHliJLnu5PmnZ/ml7bpl7Top4bkuLrotoXmnJ/lu7bmnJ8gKOe6oueBryksIOWFtuS9meS4uuato+W4uCAo57u/54GvKVxyXG5jb25zdCBpc0RlbGF5ZWQgPSBjb21wdXRlZCgoKSA9PiB7XHJcblx0aWYgKCFzZWxlY3RlZFRhc2sudmFsdWUpIHJldHVybiBmYWxzZTtcclxuXHRjb25zdCBlbmQgPSB0b0RheVN0YXJ0KHNlbGVjdGVkVGFzay52YWx1ZS5lbmREYXRlKTtcclxuXHRpZiAoIWVuZCkgcmV0dXJuIGZhbHNlO1xyXG5cdGNvbnN0IHRvZGF5ID0gbmV3IERhdGUoKTtcclxuXHR0b2RheS5zZXRIb3VycygwLCAwLCAwLCAwKTtcclxuXHRyZXR1cm4gdG9kYXkuZ2V0VGltZSgpID4gZW5kLmdldFRpbWUoKTtcclxufSk7XHJcblxyXG5jb25zdCBkYXRhUnVsZXMgPSByZWFjdGl2ZTxhbnk+KHtcclxuXHRwcm9qZWN0SWQ6IFt7IHJlcXVpcmVkOiB0cnVlLCBtZXNzYWdlOiB0KCd0aW1lc2hlZXQuc2VsZWN0UHJvamVjdFRpcCcpLCB0cmlnZ2VyOiAnY2hhbmdlJyB9XSxcclxuXHRwbGFuSWQ6IFt7IHJlcXVpcmVkOiB0cnVlLCBtZXNzYWdlOiB0KCd0aW1lc2hlZXQuc2VsZWN0UGxhblRpcCcpLCB0cmlnZ2VyOiAnY2hhbmdlJyB9XSxcclxuXHR3YnNUYXNrSWQ6IFt7IHJlcXVpcmVkOiB0cnVlLCBtZXNzYWdlOiB0KCd0aW1lc2hlZXQuc2VsZWN0VGFza1RpcCcpLCB0cmlnZ2VyOiAnY2hhbmdlJyB9XSxcclxuXHR3b3JrRGF0ZTogW3sgcmVxdWlyZWQ6IHRydWUsIG1lc3NhZ2U6IHQoJ3RpbWVzaGVldC53b3JrRGF0ZVJlcXVpcmVkJyksIHRyaWdnZXI6ICdjaGFuZ2UnIH1dLFxyXG5cdHdvcmtIb3VyczogW3sgcmVxdWlyZWQ6IHRydWUsIG1lc3NhZ2U6IHQoJ3RpbWVzaGVldC53b3JrSG91cnNSZXF1aXJlZCcpLCB0cmlnZ2VyOiAnY2hhbmdlJyB9XSxcclxuXHR3b3JrRGVzYzogW3sgcmVxdWlyZWQ6IHRydWUsIG1lc3NhZ2U6IHQoJ3RpbWVzaGVldC53b3JrRGVzY1JlcXVpcmVkJyksIHRyaWdnZXI6ICdibHVyJyB9XSxcclxufSk7XHJcblxyXG4vLyDmnIDov5/loavmiqXlpKnmlbAgKOezu+e7n+WPguaVsCBQSlRfVElNRVNIRUVUX0JBQ0tGSUxMX0RBWVMg5o6n5Yi277yM5ZCr5b2T5aSp5YWxIGJhY2tmaWxsRGF5cyDlpKkpXHJcbi8vIOWIneWni+WAvOS9v+eUqCBERUZBVUxUX0JBQ0tGSUxMX0RBWVMg5L2c5Li65Yqg6L295YmNIGZhbGxiYWNr77yMb25Nb3VudGVkIOaXtueri+WNs+S7juWQjuerr+WKoOi9veecn+WunuWAvFxyXG5jb25zdCBiYWNrZmlsbERheXMgPSByZWYoREVGQVVMVF9CQUNLRklMTF9EQVlTKTtcclxuXHJcbi8vIOe7hOS7tuaMgui9veaXtueri+WNs+WKoOi9veezu+e7n+WPguaVsO+8jOS/neivgSBkaXNhYmxlZERhdGUg5LiO5pWw5o2u5bqT5LiA6Ie0XHJcbm9uTW91bnRlZCgoKSA9PiB7XHJcblx0bG9hZEJhY2tmaWxsRGF5cygpLnRoZW4oKHYpID0+IChiYWNrZmlsbERheXMudmFsdWUgPSB2KSk7XHJcbn0pO1xyXG5cclxuLy8g5LuF5YWB6K645aGr5oql5LuK5aSp5Y+K5b6A5YmNIChiYWNrZmlsbERheXMtMSkg5aSp5YaFXHJcbmNvbnN0IGRpc2FibGVkRGF0ZSA9IChkYXRlOiBEYXRlKSA9PiB7XHJcblx0Y29uc3QgdG9kYXkgPSBuZXcgRGF0ZSgpO1xyXG5cdHRvZGF5LnNldEhvdXJzKDIzLCA1OSwgNTksIDk5OSk7XHJcblx0Y29uc3QgbWluID0gbmV3IERhdGUoKTtcclxuXHRtaW4uc2V0RGF0ZShtaW4uZ2V0RGF0ZSgpIC0gKGJhY2tmaWxsRGF5cy52YWx1ZSAtIDEpKTtcclxuXHRtaW4uc2V0SG91cnMoMCwgMCwgMCwgMCk7XHJcblx0cmV0dXJuIGRhdGUuZ2V0VGltZSgpID4gdG9kYXkuZ2V0VGltZSgpIHx8IGRhdGUuZ2V0VGltZSgpIDwgbWluLmdldFRpbWUoKTtcclxufTtcclxuXHJcbmNvbnN0IG9wZW5EaWFsb2cgPSBhc3luYyAocm93PzogYW55LCBwcmVzZXQ/OiB7IHdvcmtEYXRlPzogc3RyaW5nOyB3YnNUYXNrSWQ/OiBzdHJpbmc7IGRpc2FibGVUYXNrU2VsZWN0PzogYm9vbGVhbjsgZGF5VG90YWw/OiBudW1iZXIgfSkgPT4ge1xyXG5cdHZpc2libGUudmFsdWUgPSB0cnVlO1xyXG5cdGxvYWRpbmcudmFsdWUgPSB0cnVlO1xyXG5cdHJlYWRvbmx5LnZhbHVlID0gZmFsc2U7XHJcblx0ZGlzYWJsZVRhc2tTZWxlY3QudmFsdWUgPSBwcmVzZXQ/LmRpc2FibGVUYXNrU2VsZWN0IHx8IGZhbHNlO1xyXG5cdGN1cnJlbnREYXlUb3RhbC52YWx1ZSA9IHByZXNldD8uZGF5VG90YWwgPz8gMDtcclxuXHRjdXJyZW50V29ya0hvdXJzLnZhbHVlID0gMDtcclxuXHRmb3JtLmlkID0gJyc7XHJcblx0Zm9ybS5wcm9qZWN0SWQgPSB1bmRlZmluZWQ7XHJcblx0Zm9ybS5wbGFuSWQgPSB1bmRlZmluZWQ7XHJcblx0Zm9ybS53YnNUYXNrSWQgPSBwcmVzZXQ/Lndic1Rhc2tJZCB8fCB1bmRlZmluZWQ7XHJcblx0Zm9ybS53b3JrRGF0ZSA9IHByZXNldD8ud29ya0RhdGUgfHwgJyc7XHJcblx0Zm9ybS53b3JrSG91cnMgPSB1bmRlZmluZWQ7XHJcblx0Zm9ybS53b3JrRGVzYyA9ICcnO1xyXG5cdGZvcm0uY29uZmlybUZsYWcgPSAnMCc7XHJcblx0bmV4dFRpY2soKCkgPT4ge1xyXG5cdFx0ZGF0YUZvcm1SZWYudmFsdWU/LmNsZWFyVmFsaWRhdGUoKTtcclxuXHR9KTtcclxuXHR0cnkge1xyXG5cdFx0Ly8g57qn6IGU5pWw5o2uXHJcblx0XHRjb25zdCBvcHRzID0gYXdhaXQgdGltZXNoZWV0RmlsbE9wdGlvbnMoKTtcclxuXHRcdHByb2plY3RMaXN0LnZhbHVlID0gb3B0cy5kYXRhIHx8IFtdO1xyXG5cdFx0Ly8g57yW6L6RL+mihOe9ruS7u+WKoTog5Zue5pi+6aG555uuL+iuoeWIki/ku7vliqFcclxuXHRcdGNvbnN0IHRhc2tJZCA9IGZvcm0ud2JzVGFza0lkIHx8IChyb3cgJiYgcm93LmlkID8gcm93Lndic1Rhc2tJZCA6IHVuZGVmaW5lZCk7XHJcblx0XHRpZiAodGFza0lkKSB7XHJcblx0XHRcdGNvbnN0IHsgZGF0YTogdGFzayB9ID0gYXdhaXQgdGltZXNoZWV0VGFza0RldGFpbHModGFza0lkKTtcclxuXHRcdFx0aWYgKHRhc2spIHtcclxuXHRcdFx0XHRmb3JtLnByb2plY3RJZCA9IHRhc2sucHJvamVjdElkO1xyXG5cdFx0XHRcdGZvcm0ucGxhbklkID0gdGFzay5wbGFuSWQ7XHJcblx0XHRcdFx0Zm9ybS53YnNUYXNrSWQgPSB0YXNrLmlkO1xyXG5cdFx0XHRcdC8vIOWOhuWPsuW3suWhq+S7u+WKoeWPr+iDveW3suWFs+mXrS/kuI3lnKjlj6/loavmiqXnqpflj6PvvIzpnIDooaXlhYXov5vnuqfogZTkuIvmi4nkvr/kuo7lm57mmL5cclxuXHRcdFx0XHRpZiAoIXRhc2tPcHRpb25zLnZhbHVlLnNvbWUoKHg6IGFueSkgPT4gU3RyaW5nKHguaWQpID09PSBTdHJpbmcodGFzay5pZCkpKSB7XHJcblx0XHRcdFx0XHRhcHBlbmRUYXNrVG9PcHRpb25zKHRhc2spO1xyXG5cdFx0XHRcdH1cclxuXHRcdFx0fVxyXG5cdFx0fVxyXG5cdFx0aWYgKHJvdyAmJiByb3cuaWQpIHtcclxuXHRcdFx0Zm9ybS5pZCA9IHJvdy5pZDtcclxuXHRcdFx0Zm9ybS53b3JrRGF0ZSA9IHJvdy53b3JrRGF0ZTtcclxuXHRcdFx0Zm9ybS53b3JrSG91cnMgPSByb3cud29ya0hvdXJzO1xyXG5cdFx0XHRmb3JtLndvcmtEZXNjID0gcm93LndvcmtEZXNjO1xyXG5cdFx0XHRmb3JtLmNvbmZpcm1GbGFnID0gcm93LmNvbmZpcm1GbGFnO1xyXG5cdFx0XHRjdXJyZW50V29ya0hvdXJzLnZhbHVlID0gTnVtYmVyKHJvdy53b3JrSG91cnMgfHwgMCk7XHJcblx0XHRcdC8vIOS7heiNieeovy/lt7LpqbPlm57lj6/nvJbovpHvvIzlhbbkvZnnirbmgIHlj6ror7tcclxuXHRcdFx0cmVhZG9ubHkudmFsdWUgPSByb3cuc3RhdHVzICYmICFbJ0RSQUZUJywgJ1JFSkVDVEVEJ10uaW5jbHVkZXMocm93LnN0YXR1cyk7XHJcblx0XHR9XHJcblx0fSBmaW5hbGx5IHtcclxuXHRcdGxvYWRpbmcudmFsdWUgPSBmYWxzZTtcclxuXHR9XHJcbn07XHJcblxyXG4vLyDlsIbkuI3lnKjnuqfogZTpgInpobnkuK3nmoTku7vliqHooaXlhYXliLDlr7nlupTpobnnm64v6K6h5YiS5LiLICjnvJbovpHljoblj7Llt7LloavmiqXorrDlvZXml7YpXHJcbmNvbnN0IGFwcGVuZFRhc2tUb09wdGlvbnMgPSAodGFzazogYW55KSA9PiB7XHJcblx0Y29uc3QgcElkeCA9IHByb2plY3RMaXN0LnZhbHVlLmZpbmRJbmRleCgocCkgPT4gU3RyaW5nKHAuaWQpID09PSBTdHJpbmcodGFzay5wcm9qZWN0SWQpKTtcclxuXHQvLyDpobnnm67kuI3lnKjnuqfogZTliJfooajkuK0gKOWmguW3sumdnumhueebruaIkOWRmC/pobnnm67lt7LlhbPpl60pOiDnm7TmjqXooaXlhYXpobnnm67oioLngrnvvIzkv53or4HnvJbovpHlm57mmL5cclxuXHRpZiAocElkeCA9PT0gLTEpIHtcclxuXHRcdHByb2plY3RMaXN0LnZhbHVlLnB1c2goe1xyXG5cdFx0XHRpZDogdGFzay5wcm9qZWN0SWQsXHJcblx0XHRcdHByb2plY3ROYW1lOiB0YXNrLnByb2plY3ROYW1lIHx8IGAke3QoJ3RpbWVzaGVldC5wcm9qZWN0TmFtZScpfSMke3Rhc2sucHJvamVjdElkfWAsXHJcblx0XHRcdHBsYW5zOiBbeyBpZDogdGFzay5wbGFuSWQsIHBsYW5OYW1lOiB0YXNrLnBsYW5OYW1lIHx8ICfmnKrmjpLmnJ8nLCB0YXNrczogW3Rhc2tdIH1dLFxyXG5cdFx0fSk7XHJcblx0XHRyZXR1cm47XHJcblx0fVxyXG5cdGNvbnN0IHByb2plY3QgPSBwcm9qZWN0TGlzdC52YWx1ZVtwSWR4XTtcclxuXHRjb25zdCBwbElkeCA9IChwcm9qZWN0LnBsYW5zIHx8IFtdKS5maW5kSW5kZXgoKHBsOiBhbnkpID0+IFN0cmluZyhwbC5pZCkgPT09IFN0cmluZyh0YXNrLnBsYW5JZCkpO1xyXG5cdGlmIChwbElkeCA9PT0gLTEpIHtcclxuXHRcdHByb2plY3QucGxhbnMgPSBbLi4uKHByb2plY3QucGxhbnMgfHwgW10pLCB7IGlkOiB0YXNrLnBsYW5JZCwgcGxhbk5hbWU6IHRhc2sucGxhbk5hbWUgfHwgJ+acquaOkuacnycsIHRhc2tzOiBbdGFza10gfV07XHJcblx0fSBlbHNlIHtcclxuXHRcdHByb2plY3QucGxhbnNbcGxJZHhdID0ge1xyXG5cdFx0XHQuLi5wcm9qZWN0LnBsYW5zW3BsSWR4XSxcclxuXHRcdFx0dGFza3M6IFsuLi4ocHJvamVjdC5wbGFuc1twbElkeF0udGFza3MgfHwgW10pLCB0YXNrXSxcclxuXHRcdH07XHJcblx0fVxyXG59O1xyXG5cclxuLyoqXHJcbiAqIOagoemqjOW5tuS/neWtmOW3peaXtuiusOW9lVxyXG4gKiBAcGFyYW0gc3VibWl0QWZ0ZXIg5L+d5a2Y5oiQ5Yqf5ZCO5piv5ZCm55u05o6l5o+Q5Lqk5a6h5om5XHJcbiAqL1xyXG5jb25zdCBzYXZlQW5kTWF5YmVTdWJtaXQgPSBhc3luYyAoc3VibWl0QWZ0ZXI6IGJvb2xlYW4pID0+IHtcclxuXHRpZiAobG9hZGluZy52YWx1ZSkgcmV0dXJuO1xyXG5cdGNvbnN0IGlzTmV3ID0gIWZvcm0uaWQ7XHJcblx0Y29uc3QgdmFsaWQgPSBhd2FpdCBkYXRhRm9ybVJlZi52YWx1ZS52YWxpZGF0ZSgpLmNhdGNoKCgpID0+IHt9KTtcclxuXHRpZiAoIXZhbGlkKSByZXR1cm47XHJcblx0Ly8g5Y2V5pel5bel5pe26LaF6L+HIDE2IOWwj+aXtumcgOS6jOasoeehruiupFxyXG5cdGlmIChmb3JtLndvcmtIb3VycyA+IDE2ICYmIGZvcm0uY29uZmlybUZsYWcgIT09ICcxJykge1xyXG5cdFx0dHJ5IHtcclxuXHRcdFx0YXdhaXQgdXNlTWVzc2FnZUJveCgpLmNvbmZpcm0odCgndGltZXNoZWV0LmNvbmZpcm1PdmVyMTYnKSk7XHJcblx0XHRcdGZvcm0uY29uZmlybUZsYWcgPSAnMSc7XHJcblx0XHR9IGNhdGNoIHtcclxuXHRcdFx0Zm9ybS5jb25maXJtRmxhZyA9ICcwJztcclxuXHRcdFx0cmV0dXJuO1xyXG5cdFx0fVxyXG5cdH1cclxuXHQvLyDlvZPlpKnmiYDmnInku7vliqHmgLvlt6Xml7bkuI3lvpfotoXov4cyNOWwj+aXtlxyXG5cdGNvbnN0IG5ld0RheVRvdGFsID0gY3VycmVudERheVRvdGFsLnZhbHVlIC0gY3VycmVudFdvcmtIb3Vycy52YWx1ZSArIE51bWJlcihmb3JtLndvcmtIb3VycyB8fCAwKTtcclxuXHRpZiAobmV3RGF5VG90YWwgPiAyNCkge1xyXG5cdFx0Y29uc3QgbWF4QWxsb3dlZCA9IE1hdGgubWF4KDI0IC0gY3VycmVudERheVRvdGFsLnZhbHVlICsgY3VycmVudFdvcmtIb3Vycy52YWx1ZSwgMC41KTtcclxuXHRcdHVzZU1lc3NhZ2UoKS53YXJuaW5nKHQoJ3RpbWVzaGVldC5kYXlUb3RhbE92ZXIyNCcsIHsgZGF0ZTogZm9ybS53b3JrRGF0ZSB9KSk7XHJcblx0XHRmb3JtLndvcmtIb3VycyA9IE1hdGgucm91bmQobWF4QWxsb3dlZCAqIDEwKSAvIDEwO1xyXG5cdFx0Zm9ybS5jb25maXJtRmxhZyA9ICcwJztcclxuXHRcdHJldHVybjtcclxuXHR9XHJcblx0bG9hZGluZy52YWx1ZSA9IHRydWU7XHJcblx0dHJ5IHtcclxuXHRcdC8vIOWQjuerr+S7heaOpeaUtiB3YnNUYXNrSWTvvIznuqfogZTpgInmi6nnmoTpobnnm64v6K6h5YiS5LiN5Y+C5LiO5o+Q5LqkXHJcblx0XHRjb25zdCBwYXlsb2FkID0geyAuLi5mb3JtIH07XHJcblx0XHRkZWxldGUgcGF5bG9hZC5wcm9qZWN0SWQ7XHJcblx0XHRkZWxldGUgcGF5bG9hZC5wbGFuSWQ7XHJcblx0XHQvLyDmlrDlop7mjqXlj6Pov5Tlm57mlrDorrDlvZVJRO+8jOeUqOS6juS/neWtmOWQjuebtOaOpeaPkOS6pOWuoeaJuVxyXG5cdFx0bGV0IHJlY29yZElkID0gZm9ybS5pZDtcclxuXHRcdGlmIChpc05ldykge1xyXG5cdFx0XHRjb25zdCB7IGRhdGEgfSA9IGF3YWl0IHRpbWVzaGVldEFkZChwYXlsb2FkKTtcclxuXHRcdFx0cmVjb3JkSWQgPSBkYXRhO1xyXG5cdFx0fSBlbHNlIHtcclxuXHRcdFx0YXdhaXQgdGltZXNoZWV0RWRpdChwYXlsb2FkKTtcclxuXHRcdH1cclxuXHRcdGlmIChzdWJtaXRBZnRlcikge1xyXG5cdFx0XHRhd2FpdCB0aW1lc2hlZXRTdWJtaXQoeyB0aW1lc2hlZXRJZHM6IFtyZWNvcmRJZF0gfSk7XHJcblx0XHRcdHVzZU1lc3NhZ2UoKS5zdWNjZXNzKHQoJ3RpbWVzaGVldC5jb25maXJtQW5kU3VibWl0U3VjY2VzcycpKTtcclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdHVzZU1lc3NhZ2UoKS5zdWNjZXNzKHQoaXNOZXcgPyAnY29tbW9uLmFkZFN1Y2Nlc3NUZXh0JyA6ICdjb21tb24uZWRpdFN1Y2Nlc3NUZXh0JykpO1xyXG5cdFx0fVxyXG5cdFx0dmlzaWJsZS52YWx1ZSA9IGZhbHNlO1xyXG5cdFx0ZW1pdCgncmVmcmVzaCcpO1xyXG5cdH0gY2F0Y2ggKGVycjogYW55KSB7XHJcblx0XHR1c2VNZXNzYWdlKCkuZXJyb3IoZXJyLm1zZyk7XHJcblx0fSBmaW5hbGx5IHtcclxuXHRcdGxvYWRpbmcudmFsdWUgPSBmYWxzZTtcclxuXHR9XHJcbn07XHJcblxyXG4vLyDkv53lrZhcclxuY29uc3Qgb25TdWJtaXQgPSAoKSA9PiBzYXZlQW5kTWF5YmVTdWJtaXQoZmFsc2UpO1xyXG5cclxuLy8g56Gu6K6k5bm255u05o6l5o+Q5Lqk5a6h5om5XHJcbmNvbnN0IG9uQ29uZmlybUFuZFN1Ym1pdCA9ICgpID0+IHNhdmVBbmRNYXliZVN1Ym1pdCh0cnVlKTtcclxuXHJcbmRlZmluZUV4cG9zZSh7IG9wZW5EaWFsb2cgfSk7XHJcbjwvc2NyaXB0PlxyXG5cclxuPHN0eWxlIHNjb3BlZD5cclxuLmRlbGF5LWxpZ2h0IHtcclxuXHRkaXNwbGF5OiBpbmxpbmUtYmxvY2s7XHJcblx0d2lkdGg6IDE0cHg7XHJcblx0aGVpZ2h0OiAxNHB4O1xyXG5cdG1hcmdpbi1yaWdodDogNnB4O1xyXG5cdGJvcmRlci1yYWRpdXM6IDUwJTtcclxuXHR2ZXJ0aWNhbC1hbGlnbjogbWlkZGxlO1xyXG59XHJcblxyXG4uZGVsYXktbGlnaHQuaXMtZGVsYXllZCB7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogI2Y1NmM2YztcclxuXHRib3gtc2hhZG93OiAwIDAgNnB4IHJnYmEoMjQ1LCAxMDgsIDEwOCwgMC44KTtcclxufVxyXG5cclxuLmRlbGF5LWxpZ2h0LmlzLW5vcm1hbCB7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogIzY3YzIzYTtcclxuXHRib3gtc2hhZG93OiAwIDAgNnB4IHJnYmEoMTAzLCAxOTQsIDU4LCAwLjgpO1xyXG59XHJcblxyXG4uZGVsYXktdGV4dCB7XHJcblx0dmVydGljYWwtYWxpZ246IG1pZGRsZTtcclxufVxyXG48L3N0eWxlPlxyXG4iXSwiZmlsZSI6IkQ6L3BpZ3gtcHJvamVjdC9yZWZhY3Rvci11aS9zcmMvdmlld3MvcHJvamVjdC90aW1lc2hlZXQvZm9ybS52dWUifQ==