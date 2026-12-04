const amqp = require("amqplib")

const consumeNewVideoNotifications = async () => {
    try {
        const connection = await amqp.connect("amqp://localhost")
        const channel = await connection.createChannel()

        const exchange = "header_exchange"
        const exchange_type = "headers"

        await channel.assertExchange(exchange, exchange_type, { durable: true })

        const q = await channel.assertQueue("", { exclusive: true })
        console.log("Waiting for new video notifications")

        await channel.bindQueue(q.queue, exchange, "", {
            "x-match": "all",
            "notification-type": "new_video",
            "content-type": "video"
        })

        channel.consume(q.queue, (msg) => {
            if (msg != null) {
                const message = msg.content.toString()
                console.log("Received new video notification", message)
                channel.ack(msg)
            }
        })
    } catch (error) {
        console.log("Error: ", error)
    }
}

consumeNewVideoNotifications()