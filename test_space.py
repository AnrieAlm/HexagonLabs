#!/usr/bin/env python3
"""Test script for Space API"""
from gradio_client import Client
import time

print("🔗 Connecting to RaccoonSpace...")
client = Client("FAO0-k4mrthrohrnoai34u50u/RaccoonSpace")

print("🤖 Asking: 'who is anriel'...")
answer = client.predict(
    question="who is anriel",
    context="",
    api_name="/generate_answer"
)

print(f"\n✅ Answer: {answer}")
