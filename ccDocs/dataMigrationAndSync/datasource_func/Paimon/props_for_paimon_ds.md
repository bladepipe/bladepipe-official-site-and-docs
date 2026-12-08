---
id: props_for_paimon_ds
title: Paimon 数据源配置
description: 在 CloudCanal 中配置自建 Paimon 和阿里云 DLF 数据源
---

自建 Paimon 使用文件系统 Catalog 时，Warehouse 是存放表元数据和数据文件的根路径。阿里云数据湖构建（DLF）通过 REST Catalog 访问 Paimon 表，Warehouse 填 DLF 数据目录名称。

## 操作路径

在 **数据源管理** 中点击 **新增数据源**。

- 自建 Paimon：在 **自建** 中选择 **Paimon**。
- 阿里云 DLF：在 **阿里云** 中将 **获取方式** 设为 **手动填写**，再选择 **DataLakeFormation**。

### 通用配置

- **版本号**：按自建 Paimon 的实际版本选择。
- **网络地址**：只填写主机名，按需加端口。
- **描述**：填写便于识别数据源的业务说明。
- **物理位置**：为可选标记，可按数据中心位置选择。

自建 Paimon 对接对象存储时，选择 **AK/SK** 认证。对象存储和 DLF 的访问密钥填在 **AccessKey** 和 **SecretKey** 中。

### 额外参数

- **metastoreType**：指定 Catalog 类型。自建文件系统配置选择 filesystem，DLF 选择 rest。
- **httpsEnabled**：控制 Amazon S3、MinIO、华为云 OBS、阿里云 OSS 和 DLF 的接入协议。使用 HTTPS 时开启，使用 HTTP 时关闭。腾讯云 COS 的 HTTPS 在 **catalogProps** 中配置。
- **warehouse**：在文件系统 Catalog 中填完整 URI，在 DLF 中填数据目录名称。
- **catalogProps**：在需要传入额外配置时填写 JSON 对象。如果当前版本通过此处填写 S3 密钥，使用 `s3.access-key` 和 `s3.secret-key`。

## 配置示例

按实际的区域、主机名、桶名和路径替换示例值。

<div style={{ overflowWrap: 'anywhere' }}>

### Amazon S3

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | s3.ap-southeast-1.amazonaws.com |
| httpsEnabled | 开启 |
| warehouse | s3://example-bucket/paimon/warehouse/ |

网络地址使用桶所在区域的 S3 Endpoint。在 **catalogProps** 中填写以下 JSON，使用虚拟主机方式访问桶。

```json
{
  "s3.path-style-access": "false"
}
```

### MinIO

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | minio.example.com:9000 |
| httpsEnabled | HTTP 关闭，HTTPS 开启 |
| warehouse | s3://example-bucket/paimon/warehouse/ |

网络地址使用 CloudCanal 节点可访问的 MinIO 地址和端口。如果 MinIO 使用路径式访问，在 **catalogProps** 中填写以下 JSON。

```json
{
  "s3.path-style-access": "true"
}
```

### 华为云 OBS

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | obs.cn-north-4.myhuaweicloud.com |
| httpsEnabled | 开启 |
| warehouse | s3://example-bucket/paimon/warehouse/ |

网络地址使用桶所在区域的 OBS Endpoint。客户端将 **warehouse** 中的桶名加到请求域名前。桶名含英文句号时，HTTPS 虚拟主机方式会遇到证书校验问题。详情请参考[华为云 OBS 访问规则](https://support.huaweicloud.com/usermanual-obs/obs_41_0003.html)、[OBS 桶命名规则](https://support.huaweicloud.com/qs-obs/obs_qs_0001.html)。

在 **catalogProps** 中填写以下 JSON，使用虚拟主机方式访问桶。

```json
{
  "s3.path-style-access": "false"
}
```

### 阿里云 OSS

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | oss-cn-hangzhou-internal.aliyuncs.com |
| httpsEnabled | 开启 |
| warehouse | oss://example-bucket/paimon/warehouse/ |

示例使用杭州内网 Endpoint。CloudCanal 节点需要能访问桶所在地域的内网接入点。自 2025 年 3 月 20 日起开通 OSS 的账户，通过公网调用中国内地桶的数据 API 时需使用桶绑定的自定义域名。详情请参考 [阿里云 OSS 地域和接入点](https://www.alibabacloud.com/help/zh/oss/user-guide/regions-and-endpoints)、[OSS 公网访问规则](https://www.alibabacloud.com/zh/notice/oss_update_notice_policy_change_in_calling_data_api_operations_via_the_default_public_domain_name_45a?_p_lc=1)。

### 腾讯云 COS

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | cos.ap-guangzhou.myqcloud.com |
| warehouse | cosn://example-bucket-1250000000/paimon/warehouse/ |

网络地址使用桶所在地域的 COS Endpoint。**warehouse** 中的桶名包含 APPID。使用 HTTPS 时，在 **catalogProps** 中填写以下 JSON。

```json
{
  "fs.cosn.useHttps": "true"
}
```

### HDFS

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | namenode.example.com:8020 |
| 认证方式 | 无 |
| warehouse | hdfs://namenode.example.com:8020/paimon/warehouse/ |

集群启用 Kerberos 时，**认证方式**选择 **KERBEROS**，在 **账号** 中填写 Principal，再上传 **Kerberos 配置文件**和 **Keytab 文件**。

### 本地文件系统

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | localhost |
| 认证方式 | 无 |
| warehouse | file:///data/paimon/warehouse/ |

确保 Sidecar 和 Worker 上的 Warehouse 路径指向同一个仓库。

### 阿里云 DLF 2.0

| 字段 | 填写示例 |
| --- | --- |
| 网络地址 | cn-hangzhou-vpc.dlf.aliyuncs.com |
| httpsEnabled | 关闭 |
| metastoreType | rest |
| warehouse | my_catalog |
| AccessKey | 有权访问数据目录的阿里云 AccessKey ID |
| SecretKey | 对应的阿里云 AccessKey Secret |

示例使用杭州 VPC 的 Paimon REST 接入点，通过 HTTP 连接。**warehouse** 填写 DLF 控制台中已有的数据目录名称。

CloudCanal 会从标准接入点识别地域，并使用 DLF 提供的令牌。如果需要显式设置，在 **catalogProps** 中填写以下 JSON，将地域改为接入点所在的地域。详情请参考[阿里云 DLF REST Catalog 参数](https://www.alibabacloud.com/help/zh/dlf/dlf-2-0/developer-reference/api-overview)。

```json
{
  "dlf.region": "cn-hangzhou",
  "token.provider": "dlf"
}
```

</div>
