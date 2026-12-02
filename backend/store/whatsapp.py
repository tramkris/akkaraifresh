import requests

def send_whatsapp_message(message):

    phone = "919876543210"  # your number

    apikey = "1234567"

    url = (

        "https://api.callmebot.com/whatsapp.php"

        f"?phone={phone}"

        f"&text={message}"

        f"&apikey={apikey}"

    )

    requests.get(url)