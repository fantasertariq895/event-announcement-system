import { SNSClient, SubscribeCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({ region: "us-east-1" });

export const handler = async (event) => {
  console.log("Incoming event:", event);

  try {
    const body = JSON.parse(event.body || "{}");
    const email = (body.email || "").trim();

    if (!email) {
      return response(400, { message: "Email is required." });
    }

    const topicArn = process.env.SNS_TOPIC_ARN;
    if (!topicArn) {
      throw new Error("Missing SNS_TOPIC_ARN environment variable");
    }

    const command = new SubscribeCommand({
      TopicArn: topicArn,
      Protocol: "email",
      Endpoint: email,
    });

    const result = await sns.send(command);
    console.log("SNS subscribe result:", result);

    return response(200, {
      message: `Subscription email sent to ${email}. Please confirm.`,
    });
  } catch (err) {
    console.error("Error in SubscriptionLambda:", err);
    return response(500, {
      message: "Internal Server Error",
      error: err.message,
    });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "OPTIONS,POST",
    },
    body: JSON.stringify(body),
  };
}
