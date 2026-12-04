const amqp = require("amqplib")

const consumeCommentLikeNotifications = async () => {
    try {
        const connection = await amqp.connect("amqp://localhost")
        const channel = await connection.createChannel()

        const exchange = "header_exchange"
        const exchange_type = "headers"

        await channel.assertExchange(exchange, exchange_type, { durable: true })

        const q = await channel.assertQueue("", { exclusive: true })
        console.log("Waiting for any matching notifications")

        await channel.bindQueue(q.queue, exchange, "", {
            "x-match": "any",
            "notification-type-comment": "comment",
            "notification-type-like": "like",
        })

        channel.consume(q.queue, (msg) => {
            if (msg != null) {
                const message = msg.content.toString()
                console.log("Received any matching notification", message)
                channel.ack(msg)
            }
        })
    } catch (error) {
        console.log("Error: ", error)
    }
}

consumeCommentLikeNotifications()