#!/usr/bin/env python3
"""Genie 4 (models/genie-4, v1beta) world scouting & backdrop plate capture over Async WebSocket."""
import argparse
import asyncio
import base64
import os
import sys
import wave


async def run_scout(args):
    from google import genai
    client = genai.Client(http_options={"api_version": "v1beta"})
    interaction = await client.aio.interactions.create(model="models/genie-4", api_version="v1beta", timeout=30.0)

    os.makedirs(args.out, exist_ok=True)
    frames_dir = os.path.join(args.out, "frames")
    os.makedirs(frames_dir, exist_ok=True)
    pcm_chunks = []
    frame_idx = 0
    completed = False

    try:
        async with client.aio.interactions.connect(interaction.id, api_version="v1beta", timeout=30.0) as conn:
            async def consume():
                nonlocal frame_idx
                async for event in conn.receive():
                    if event.event_type == "step.delta":
                        delta = event.delta
                        if delta.type == "video" and delta.data:
                            with open(os.path.join(frames_dir, f"g{frame_idx:04d}.jpg"), "wb") as fp:
                                fp.write(base64.b64decode(delta.data))
                            frame_idx += 1
                        elif delta.type == "audio" and delta.data:
                            pcm_chunks.append(base64.b64decode(delta.data))
                    elif event.event_type in ("error", "interaction.completed"):
                        break

            consumer = asyncio.create_task(consume())
            try:
                setup = {"event_type": "world_setup", "world_prompt": {"text": args.prompt}}
                if args.ref_image:
                    mime = "image/png" if args.ref_image.lower().endswith(".png") else "image/jpeg"
                    with open(args.ref_image, "rb") as fp:
                        setup["reference_image"] = {"mime_type": mime, "data": base64.b64encode(fp.read()).decode("ascii")}
                await conn.send(setup)
                await asyncio.sleep(min(1.5, args.seconds))
                rem = max(0.0, args.seconds - 1.5)
                if args.walk > 0 and rem > 0:
                    w_dur = min(args.walk, rem)
                    await conn.send({"event_type": "user_action", "action": "key_down", "input": "key_w"})
                    await asyncio.sleep(w_dur)
                    await conn.send({"event_type": "user_action", "action": "key_up", "input": "key_w"})
                    rem = max(0.0, rem - w_dur)
                if args.steer and rem > 0:
                    await conn.send(args.steer)
                if rem > 0:
                    await asyncio.sleep(rem)
                await conn.complete()
                completed = True
                await consumer
            except Exception:
                try:
                    await conn.cancel()
                    completed = True
                except Exception:
                    pass
                raise
            finally:
                if not consumer.done():
                    consumer.cancel()
                await asyncio.gather(consumer, return_exceptions=True)
    finally:
        if not completed:
            try:
                await client.aio.interactions.cancel(interaction.id, api_version="v1beta", timeout=15.0)
            except Exception:
                pass

    if pcm_chunks:
        wav_path = os.path.join(args.out, "genie_foley.wav")
        with wave.open(wav_path, "wb") as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(48000); wf.writeframes(b"".join(pcm_chunks))
        print(f"Saved {frame_idx} frames to {frames_dir} and 48kHz stereo Foley to {wav_path}")
    else:
        print(f"Saved {frame_idx} frames to {frames_dir}")


def main():
    p = argparse.ArgumentParser(description="Scout a 3D world with Genie 4 (models/genie-4)")
    p.add_argument("prompt")
    p.add_argument("--ref-image", dest="ref_image", default=None)
    p.add_argument("--seconds", type=float, default=5.0)
    p.add_argument("--walk", type=float, default=2.0)
    p.add_argument("--steer", default=None)
    p.add_argument("--out", default="work/scout")
    args = p.parse_args()
    if not os.environ.get("GEMINI_API_KEY"):
        print("ERROR: GEMINI_API_KEY is not set.", file=sys.stderr)
        sys.exit(2)
    asyncio.run(run_scout(args))


if __name__ == "__main__":
    main()
