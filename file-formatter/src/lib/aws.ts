import AWS from 'aws-sdk';

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

export const s3 = new AWS.S3();

export const getPresignedUrl = async (filePath: string, expiresInSeconds = 300): Promise<string> => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: filePath,
    Expires: expiresInSeconds,
  };
  return s3.getSignedUrlPromise('getObject', params);
};

export const downloadFileFromS3 = async (filePath: string): Promise<{ mimeType: string; base64: string }> => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: filePath,
  };
  const file = await s3.getObject(params).promise();
  if (!file.Body) throw new Error('File not found or empty');
  const fileBuffer = file.Body as Buffer;
  const mimeType = file.ContentType || 'application/octet-stream';
  const base64 = fileBuffer.toString('base64');
  return { mimeType, base64: `data:${mimeType};base64,${base64}` };
};