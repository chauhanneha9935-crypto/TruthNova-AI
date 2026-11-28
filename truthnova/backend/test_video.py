import os
import cv2
import numpy as np
from services.video_detector import analyze_video_file

def test_video():
    print("Generating synthetic test video...", flush=True)
    temp_video = "test_clip.mp4"
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(temp_video, fourcc, 10.0, (256, 256))

    for i in range(30):
        # Frame with a moving circle
        frame = np.zeros((256, 256, 3), dtype=np.uint8)
        cv2.circle(frame, (50 + i * 5, 128), 30, (0, 255, 0), -1)
        out.write(frame)
    out.release()

    print("Analyzing video...", flush=True)
    res = analyze_video_file(temp_video)
    print(f"[OK] Video analysis passed -> verdict: {res['verdict']}, fake_score: {res['fake_score']}, frames: {res['frame_count']}, duration: {res['duration_seconds']}s", flush=True)

    if os.path.exists(temp_video):
        os.remove(temp_video)

if __name__ == "__main__":
    test_video()
