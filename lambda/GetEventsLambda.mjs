import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({});

export const handler = async () => {
  try {
    const bucket = process.env.BUCKET_NAME;
    const key = process.env.EVENTS_KEY;

    if (!bucket || !key) throw new Error("Missing BUCKET_NAME or EVENTS_KEY env vars");

    let events = [];
    try {
      const data = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      const body = await streamToString(data.Body);
      events = JSON.parse(body || "[]");
    } catch (err) {
      if (err.name === "NoSuchKey") events = [];
      else throw err;
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,OPTIONS",
      },
      body: JSON.stringify(events),
    };
  } catch (err) {
    console.error("GetEventsLambda Error:", err);
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ message: "Internal Server Error", error: err.message }),
    };
  }
};

// Utility: convert S3 stream to string
async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf-8");
}
