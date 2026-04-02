<template>
  <div class="container">
    <Breadcrumb :items="['系统管理', '字典管理', '字典数据']"/>
    <a-card
        class="general-card"
        :body-style="{ padding: '15px' }"
        :header-style="{ padding: '15px' }"
    >
      <a-row style="margin-bottom: 16px">
        <a-col :span="12">
          <a-typography-text v-if="state.dictName" type="primary">
            {{ state.dictName }}（{{ state.queryParams.dictType }}）
          </a-typography-text>
        </a-col>
        <a-col :span="12" style="text-align: right">
          <a-space>
            <a-button type="outline" @click="goBack">
              <template #icon>
                <icon-left/>
              </template>
              返回
            </a-button>
          </a-space>
        </a-col>
      </a-row>

      <a-row :gutter="16" style="margin-bottom: 16px">
        <a-col :flex="1">
          <a-form :model="state.queryParams" layout="inline" auto-label-width>
            <a-form-item label="字典标签">
              <a-input v-model="state.queryParams.dictLabel" placeholder="请输入字典标签" allow-clear/>
            </a-form-item>
            <a-form-item label="状态">
              <a-select v-model="state.queryParams.status" placeholder="请选择" allow-clear style="width: 140px">
                <a-option
                    v-for="dict in state.statusOptions"
                    :key="dict.dictValue"
                    :value="dict.dictValue"
                    :label="dict.dictLabel"
                >{{ dict.dictLabel }}
                </a-option>
              </a-select>
            </a-form-item>
          </a-form>
        </a-col>
        <a-col flex="200px">
          <a-space>
            <a-button type="primary" @click="fetchDictDataList">
              <template #icon>
                <icon-search/>
              </template>
              查询
            </a-button>
            <a-button @click="resetQuery">
              <template #icon>
                <icon-refresh/>
              </template>
              重置
            </a-button>
          </a-space>
        </a-col>
      </a-row>

      <a-row style="margin-bottom: 16px">
        <a-col :span="12">
          <a-space>
            <a-button v-permission="['system:dict:add']" type="primary" @click="handleAdd">
              <template #icon>
                <icon-plus/>
              </template>
              新建
            </a-button>
          </a-space>
        </a-col>
      </a-row>

      <a-table
          row-key="dictCode"
          :loading="loading"
          :pagination="pagination"
          :columns="columns"
          :data="state.dictDataList"
          :bordered="false"
          @page-change="onPageChange"
      >
        <template #status="{ record }">
          <a-tag v-if="record.status === '1'" color="red">停用</a-tag>
          <a-tag v-else-if="record.status === '0'" color="blue">正常</a-tag>
          <a-tag v-else color="gray">未知</a-tag>
        </template>
        <template #optional="{ record }">
          <a-space>
            <a-button
                v-permission="['system:dict:edit']"
                type="text"
                size="mini"
                @click="handleUpdate(record.dictCode)"
            >
              <template #icon>
                <icon-edit/>
              </template>
              修改
            </a-button>
            <a-button
                v-permission="['system:dict:remove']"
                type="text"
                size="mini"
                @click="handleDelete(record)"
            >
              <template #icon>
                <icon-delete/>
              </template>
              删除
            </a-button>
          </a-space>
        </template>
      </a-table>

      <edit-dict-data
          v-model:dict-code="state.currentId"
          v-model:dict-type="state.selectedType"
          v-model:visible="state.editVisible"
          @refresh-data-list="fetchDictDataList"
      />
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import {computed, onMounted, reactive} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {Message, Modal} from '@arco-design/web-vue';
import type {TableColumnData} from '@arco-design/web-vue/es/table/interface';
import {delData, type DictDataRecord, getDicts, listData} from '@/api/system/dict-data';
import {getType} from '@/api/system/dict-type';
import useLoading from '@/hooks/loading';
import Breadcrumb from '@/components/breadcrumb/index.vue';
import EditDictData from './components/edit-dict-data.vue';

const route = useRoute();
const router = useRouter();
const {loading, setLoading} = useLoading(true);

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
});

const state = reactive({
  dictName: '',
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    dictType: '' as string | undefined,
    dictLabel: undefined as string | undefined,
    status: undefined as string | undefined,
  },
  dictDataList: [] as DictDataRecord[],
  statusOptions: [] as DictDataRecord[],
  currentId: '',
  selectedType: {} as Record<string, unknown>,
  editVisible: false,
});

const columns = computed<TableColumnData[]>(() => [
  {title: '字典编码', dataIndex: 'dictCode', width: 100},
  {title: '字典标签', dataIndex: 'dictLabel', ellipsis: true, tooltip: true, width: 200},
  {title: '字典键值', dataIndex: 'dictValue', ellipsis: true, tooltip: true, width: 150},
  {title: '字典排序', dataIndex: 'dictSort', width: 100},
  {title: '状态', dataIndex: 'status', slotName: 'status', width: 100},
  {title: '备注', dataIndex: 'remark', ellipsis: true, width: 150},
  {title: '创建时间', dataIndex: 'createTime', width: 180},
  {title: '操作', dataIndex: 'optional', slotName: 'optional', fixed: 'right', width: 180},
]);

async function initDictType() {
  const dictId = Number(route.params.dictId);
  if (!dictId) {
    Message.error('缺少字典类型');
    return;
  }
  const res = (await getType(dictId)) as { data?: Record<string, unknown> };
  const data = (res.data ?? res) as Record<string, unknown>;
  state.dictName = (data.dictName as string) || '';
  state.queryParams.dictType = data.dictType as string;
  state.selectedType = {...data};
  await fetchDictDataList();
}

async function initStatus() {
  const {data} = await getDicts('sys_normal_disable');
  state.statusOptions = data;
}

async function fetchDictDataList() {
  if (!state.queryParams.dictType) return;
  setLoading(true);
  try {
    const {rows, total} = await listData({...state.queryParams});
    state.dictDataList = rows;
    pagination.current = state.queryParams.pageNum;
    pagination.total = total;
  } finally {
    setLoading(false);
  }
}

function resetQuery() {
  state.queryParams.dictLabel = undefined;
  state.queryParams.status = undefined;
  state.queryParams.pageNum = 1;
  fetchDictDataList();
}

function onPageChange(current: number) {
  state.queryParams.pageNum = current;
  fetchDictDataList();
}

function handleAdd() {
  state.currentId = '';
  state.editVisible = true;
}

function handleUpdate(dictCode: string) {
  state.currentId = dictCode;
  state.editVisible = true;
}

function handleDelete(row: DictDataRecord) {
  Modal.confirm({
    titleAlign: 'start',
    title: '系统提示',
    content: `是否确认删除字典编码为"${row.dictCode}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      delData(row.dictCode).then(() => {
        Message.success('删除成功');
        fetchDictDataList();
      });
    },
  });
}

function goBack() {
  router.push({name: 'Dict'});
}

onMounted(async () => {
  await initStatus();
  await initDictType();
});
</script>

<style scoped lang="less">
.container {
  padding: 0 20px 20px 20px;
}
</style>
