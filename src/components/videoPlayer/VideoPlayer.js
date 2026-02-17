import React from 'react';
import useVideoPlayer from '../../hooks/useVideoPlayer';

const VideoPlayer = () => {
    const videoSrc = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4';
    const { videoRef, isPlaying, progress, handlePlayPause, handleSeekChange, handleVolumeChange } = useVideoPlayer(videoSrc);

    return (
        <div>
            <video ref={videoRef} width={320} height={240} >
                <source src={videoSrc} type="video/mp4" />
            </video>
            <div className="controls">
                <button onClick={handlePlayPause}>{isPlaying ? 'Pause' : 'Play'}</button>
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress * 100}
                    onChange={handleSeekChange}
                />
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={videoRef.current ? videoRef.current.volume * 100 : 0} // Check for null before accessing volume
                    onChange={handleVolumeChange}
                />
            </div>
        </div>
    );
};

export default VideoPlayer;