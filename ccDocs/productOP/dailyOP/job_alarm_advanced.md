---
id: job_alarm_advanced
title: 任务告警高级配置说明
description: 本文介绍 CloudCanal 任务告警的编辑权限要求及各类告警事件的配置项说明。
---

本文详细介绍 CloudCanal 任务告警的编辑权限要求及各类告警事件的配置项说明。

## 告警编辑权限说明

告警配置需要两类权限：**告警规则权限**和**告警人员权限**。

账号角色权限会影响页面上可见、可操作的功能。子账号权限是更细粒度的权限划分，决定用户是否能查看/编辑某个资源（数据源/任务等）。

具体可参考 CloudCanal 官方文档：[角色权限](../../operation/system_manage/account_and_auth/role_auth.md)、[子账号权限](../../operation/system_manage/account_and_auth/account_and_auth.md)。

<div style={{ overflowX: 'auto' }}>
  <table style={{ minWidth: '900px', tableLayout: 'fixed' }}>
    <colgroup>
      <col style={{ width: '33%' }} />
      <col style={{ width: '33%' }} />
      <col style={{ width: '33%' }} />
    </colgroup>
    <thead>
      <tr>
        <th>操作</th>
        <th>角色权限要求</th>
        <th>子账号权限要求</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>编辑任务告警规则</td>
        <td>
          <div>
            <div>• 数据同步</div>
            <div style={{ paddingLeft: '32px' }}>○ 任务</div>
            <div style={{ paddingLeft: '68px' }}>i. 任务查看</div>
            <div style={{ paddingLeft: '68px' }}>ii. 任务管理</div>
          </div>
        </td>
        <td>
          <div>
            <div>• 任务权限</div>
            <div style={{ paddingLeft: '32px' }}>○ 数据同步</div>
            <div style={{ paddingLeft: '68px' }}>▪ 任务读权限</div>
            <div style={{ paddingLeft: '68px' }}>▪ 任务写权限</div>
          </div>
        </td>
      </tr>
      <tr>
        <td>编辑告警人员</td>
        <td>
          <div>
            <div>• 数据同步</div>
            <div style={{ paddingLeft: '32px' }}>○ 任务</div>
            <div style={{ paddingLeft: '68px' }}>i. 任务查看</div>
            <div style={{ paddingLeft: '68px' }}>ii. 任务管理</div>
            <div style={{ marginTop: '12px' }}>• 系统设置</div>
            <div style={{ paddingLeft: '32px' }}>○ 子账号管理</div>
            <div style={{ paddingLeft: '68px' }}>i. 子账号管理</div>
            <div style={{ paddingLeft: '68px' }}>ii. 资源授权管理</div>
          </div>
        </td>
        <td>
          <div>
            <div>• 任务权限</div>
            <div style={{ paddingLeft: '32px' }}>○ 数据同步</div>
            <div style={{ paddingLeft: '68px' }}>▪ 任务读权限</div>
            <div style={{ paddingLeft: '68px' }}>▪ 任务写权限</div>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>

:::info
如果一个账号具有 **“全部资源”** 的权限（系统配置 - 子账号管理 - 全部资源权限），则默认会接收到所有任务的告警。
:::

## 告警事件和配置项

当前任务告警主要分为 4 类：延迟告警、异常告警、校验差异、事件告警。

| 告警类型 | 触发说明 |
| :--- | :--- |
| 延迟告警 | 同步任务延迟超过配置阈值时触发；延迟恢复稳定后发送恢复通知。 |
| 异常告警 | 任务运行过程中出现异常事件时触发。 |
| 校验差异 | 校验任务发现数据不一致或数据丢失时触发。 |
| 事件告警 | 任务触发特定业务事件时触发。 |

### 延迟告警

延迟告警用于发现同步任务消费位点落后。

| 配置项 | 说明                                                                                |
| :--- |:----------------------------------------------------------------------------------|
| 指标 | 固定为任务延迟时间，单位分钟。配置值最小为 1 分钟。                                                       |
| 告警方式 | 可选择 IM、邮箱、短信、电话。                                                                  |
| 告警抑制间隔 | 同一延迟告警在指定分钟内只通知一次。                                                                |
| 持续时间 | 延迟时间达到告警阈值并且持续指定分钟才触发延迟告警；<br/>进入延迟态后，在延迟时间小于告警阈值并且持续指定分钟才触发延迟恢复告警。                    |
| 关联异常后才发送延迟告警 | 开启后，延迟条件满足时还需要在本次延迟周期内关联到任务异常，才发送延迟告警。                  |

### 异常告警

异常告警用于通知任务运行过程中的异常。

| 配置项 | 说明 |
| :--- | :--- |
| 告警方式 | 可选择 IM、邮箱、短信、电话。 |
| 告警抑制间隔 | 同一异常告警在指定分钟内只通知一次。 |
| 关键字白名单 | 命中白名单关键字的异常不会发送告警，具体值配置为 CloudCanal 发送的告警所携带的异常信息。 |

### 校验差异

校验差异告警用于通知校验任务的数据不一致或数据丢失。

| 配置项 | 说明 |
| :--- | :--- |
| 告警方式 | 可选择 IM、邮箱、短信、电话。 |

### 事件告警

事件告警用于通知任务内的特定业务事件。

| 配置项 | 说明 |
| :--- | :--- |
| 事件 | 多选事件子类型。选择多个事件时，任一事件发生都会触发告警。 |
| 告警方式 | 可选择 IM、邮箱、短信、电话。 |

| 子事件 | 说明 |
| :--- | :--- |
| 源端数据库主备切换事件 | 任务检测到源端数据库发生主备切换时触发。 |
| DDL 事件 | 任务检测到源端 DDL 事件时触发。 |
