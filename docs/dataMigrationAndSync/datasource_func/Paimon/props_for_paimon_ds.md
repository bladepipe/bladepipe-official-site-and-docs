---
id: props_for_paimon_ds
title: Add a Paimon DataSource
description: Configure self-managed Paimon and Alibaba Cloud DLF data sources in BladePipe.
---

In a filesystem catalog, the warehouse URI points to the directory that stores Paimon table metadata and data files. Alibaba Cloud Data Lake Formation (DLF) uses a REST catalog, where the warehouse value is the DLF catalog name.

## Add the data source {#configuration-explaination}

In **DataSource**, click **Add DataSource**.

- For self-managed Paimon, select **Paimon** under **Self-managed**.
- For Alibaba Cloud DLF, select **Alibaba Cloud**, set **Method** to **Manually Fill**, and select **DataLakeFormation**.

### General configuration

- For self-managed Paimon, select the Paimon version you use in **Version**.
- In **Host**, enter the service hostname. Include a port if the service requires one.
- In **Description**, enter a description that identifies the data source.
- Set **Physical Region** if you want to label the data source by location.

For self-managed Paimon on object storage, select **AK/SK** under **Authentication**. For object storage and DLF, enter the service credentials in **AccessKey** and **SecretKey**.

### Parameter configuration

- **metastoreType**. Select **filesystem** for the self-managed examples and **rest** for DLF.
- **httpsEnabled**. Turn this on for HTTPS or off for HTTP when connecting to Amazon S3, MinIO, Huawei Cloud OBS, Alibaba Cloud OSS, or DLF. Set the protocol for Tencent Cloud COS in **catalogProps**.
- **warehouse**. Enter the full URI for a filesystem catalog or the catalog name for DLF.
- **catalogProps**. Enter a JSON object when you need to pass extra settings. If your BladePipe version takes S3 credentials here, use `s3.access-key` and `s3.secret-key`.

## Configuration examples

Replace the example values with your region, host, bucket, and warehouse details.

<div style={{ overflowWrap: 'anywhere' }}>

### Amazon S3

| Field | Example value |
| --- | --- |
| Host | s3.ap-southeast-1.amazonaws.com |
| httpsEnabled | On |
| warehouse | s3://example-bucket/paimon/warehouse/ |

Use the S3 endpoint for the bucket’s region. Enter the following JSON in **catalogProps** to use virtual-hosted-style access.

```json
{
  "s3.path-style-access": "false"
}
```

### MinIO

| Field | Example value |
| --- | --- |
| Host | minio.example.com:9000 |
| httpsEnabled | Off for HTTP, on for HTTPS |
| warehouse | s3://example-bucket/paimon/warehouse/ |

Use a MinIO host and port that your BladePipe nodes can reach. If your MinIO deployment uses path-style access, enter the following JSON in **catalogProps**.

```json
{
  "s3.path-style-access": "true"
}
```

### Huawei Cloud OBS

| Field | Example value |
| --- | --- |
| Host | obs.cn-north-4.myhuaweicloud.com |
| httpsEnabled | On |
| warehouse | s3://example-bucket/paimon/warehouse/ |

Use the OBS endpoint for the bucket’s region. The client takes the bucket name from **warehouse** and adds it to the request hostname. Periods in the bucket name cause certificate verification to fail with virtual-hosted-style access over HTTPS. See [OBS access rules](https://support.huaweicloud.com/intl/en-us/usermanual-obs/obs_41_0003.html) and [OBS bucket naming rules](https://support.huaweicloud.com/intl/en-us/usermanual-obs/en-us_topic_0045853662.html).

Enter the following JSON in **catalogProps** to use virtual-hosted-style access.

```json
{
  "s3.path-style-access": "false"
}
```

### Alibaba Cloud OSS

| Field | Example value |
| --- | --- |
| Host | oss-cn-hangzhou-internal.aliyuncs.com |
| httpsEnabled | On |
| warehouse | oss://example-bucket/paimon/warehouse/ |

The example uses the Hangzhou internal endpoint. The BladePipe nodes must be able to reach the internal endpoint for the bucket’s region. Accounts that activated OSS on or after March 20, 2025 need a custom domain bound to the bucket to call data APIs over the public network for buckets in the Chinese mainland. See [OSS regions and endpoints](https://www.alibabacloud.com/help/en/oss/user-guide/regions-and-endpoints) and [OSS public endpoint policy](https://www.alibabacloud.com/help/en/oss/user-guide/0048-00000401).

### Tencent Cloud COS

| Field | Example value |
| --- | --- |
| Host | cos.ap-guangzhou.myqcloud.com |
| warehouse | cosn://example-bucket-1250000000/paimon/warehouse/ |

Use the COS endpoint for the bucket’s region. Include the APPID in the bucket name in **warehouse**. To use HTTPS, enter the following JSON in **catalogProps**.

```json
{
  "fs.cosn.useHttps": "true"
}
```

### HDFS

| Field | Example value |
| --- | --- |
| Host | namenode.example.com:8020 |
| Authentication | None |
| warehouse | hdfs://namenode.example.com:8020/paimon/warehouse/ |

If your HDFS cluster uses Kerberos, set **Authentication** to **Kerberos**. Enter the principal in **Account** and upload the **Kerberos Configuration File** and **Keytab file**.

### Local file system

| Field | Example value |
| --- | --- |
| Host | localhost |
| Authentication | None |
| warehouse | file:///data/paimon/warehouse/ |

Make sure the warehouse path points to the same storage on the Sidecar and the Worker.

### Alibaba Cloud DLF 2.0

| Field | Example value |
| --- | --- |
| Host | cn-hangzhou-vpc.dlf.aliyuncs.com |
| httpsEnabled | Off |
| metastoreType | rest |
| warehouse | my_catalog |
| AccessKey | Alibaba Cloud AccessKey ID with access to the catalog |
| SecretKey | Corresponding Alibaba Cloud AccessKey secret |

The example uses the Hangzhou VPC Paimon REST endpoint over HTTP. In **warehouse**, enter the name of an existing catalog from the DLF console.

BladePipe infers the region from a standard endpoint and uses DLF as the token provider. To set these values explicitly, enter the following JSON in **catalogProps**. Use the region of your endpoint. See [DLF REST catalog parameters](https://www.alibabacloud.com/help/en/dlf/dlf-2-0/developer-reference/api-overview).

```json
{
  "dlf.region": "cn-hangzhou",
  "token.provider": "dlf"
}
```

</div>
