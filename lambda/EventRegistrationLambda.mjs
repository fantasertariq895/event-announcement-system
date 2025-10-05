import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const s3 = new S3Client({});
const sns = new SNSClient({});

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { title, datetime, location, description } = body;

    if (!title || !datetime || !location)
      return response(400, { message: "title, datetime, and location are required." });

    const bucket = process.env.BUCKET_NAME;
    const key = process.env.EVENTS_KEY;
    const topicArn = process.env.SNS_TOPIC_ARN;

    if (!bucket || !key || !topicArn)
      throw new Error("Missing required environment variables.");

    // Load existing events
    let events = [];
    try {
      const data = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      const text = await streamToString(data.Body);
      events = JSON.parse(text || "[]");
    } catch (err) {
      if (err.name !== "NoSuchKey") throw err;
      events = [];
    }

    // Add new event
    const newEvent = {
      id: Date.now().toString(),
      title,
      datetime,
      location,
      description: description || "",
    };
    events.push(newEvent);
    events.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

    // Save back to S3
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: JSON.stringify(events, null, 2),
        ContentType: "application/json",
      })
    );

    // Notify subscribers via SNS
    const message = `📣 New Event: ${title}\n🗓 ${datetime}\n📍 ${location}\n${description || ""}`;
    await sns.send(new PublishCommand({ TopicArn: topicArn, Subject: `New Event: ${title}`, Message: message }));

    return response(200, { message: "Event created and notifications sent!", event: newEvent });
  } catch (err) {
    console.error("EventRegistrationLambda Error:", err);
    return response(500, { message: "Internal Server Error", error: err.message });
  }
};

function response(code, body) {
  return {
    statusCode: code,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "OPTIONS,POST",
    },
    body: JSON.stringify(body),
  };
}

async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf-8");
}
