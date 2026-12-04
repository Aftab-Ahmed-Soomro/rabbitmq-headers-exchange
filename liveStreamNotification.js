const amqp = require("amqplib")

const consumeLiveStreamNotifications = async () => {
    try {
        const connection = await amqp.connect("amqp://localhost")
        const channel = await connection.createChannel()

        const exchange = "header_exchange"
        const exchange_type = "headers"

        await channel.assertExchange(exchange, exchange_type, { durable: true })

        const q = await channel.assertQueue("", { exclusive: true })
        console.log("Waiting for live stream notifications")

        await channel.bindQueue(q.queue, exchange, "", {
            "x-match": "all",
            "notification-type": "live_stream",
            "content-type": "gaming"
        })

        channel.consume(q.queue, (msg) => {
            if (msg != null) {
                const message = msg.content.toString()
                console.log("Received live stream notification", message)
                channel.ack(msg)
            }
        })
    } catch (error) {
        console.log("Error: ", error)
    }
}

consumeLiveStreamNotifications()