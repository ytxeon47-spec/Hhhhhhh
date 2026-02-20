import React, { useRef, useState, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useStore } from '../store';
import { AspectRatio, RenderFormat } from '../types';

const applyWatermark = (dataUrl: string, ratio: AspectRatio, format: RenderFormat): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            
            // Calculate dimensions based on aspect ratio
            let width = img.width;
            let height = img.height;
            let sx = 0;
            let sy = 0;

            // Target aspect ratio
            let targetRatio = 16 / 9;
            if (ratio === '1:1') targetRatio = 1;
            if (ratio === '4:5') targetRatio = 4 / 5;

            const currentRatio = width / height;

            if (currentRatio > targetRatio) {
                // Image is wider than target - crop width
                const newWidth = height * targetRatio;
                sx = (width - newWidth) / 2;
                width = newWidth;
            } else {
                // Image is taller than target - crop height
                const newHeight = width / targetRatio;
                sy = (height - newHeight) / 2;
                height = newHeight;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if(ctx) {
                // Draw cropped image
                ctx.drawImage(img, sx, sy, width, height, 0, 0, width, height);
                
                // Add cinematic watermark
                ctx.save();
                ctx.globalAlpha = 0.7;
                ctx.font = 'bold 24px Inter, sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'bottom';
                
                // Shadow for readability
                ctx.shadowColor = 'rgba(0,0,0,0.8)';
                ctx.shadowBlur = 4;
                ctx.shadowOffsetX = 2;
                ctx.shadowOffsetY = 2;
                
                ctx.fillStyle = '#ffffff';
                ctx.fillText('FrameForge Studio', width - 20, height - 20);
                
                ctx.restore();
                
                // Format selection
                const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
                const quality = format === 'jpg' ? 0.9 : 1.0;
                resolve(canvas.toDataURL(mimeType, quality));
            } else {
                resolve(dataUrl);
            }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
    });
};

export const RenderOrchestrator: React.FC = () => {
    const { gl, scene, camera } = useThree();
    const renderState = useStore(s => s.renderState);
    const updateRenderProgress = useStore(s => s.updateRenderProgress);
    const completeRender = useStore(s => s.completeRender);
    const setFrame = useStore(s => s.setFrame);
    const totalFrames = useStore(s => s.totalFrames);
    const currentFrame = useStore(s => s.currentFrame);
    
    // Local refs to manage render loop
    const framesRef = useRef<string[]>([]);
    const frameIndex = useRef<number>(0);
    const isRenderingRef = useRef<boolean>(false);
    
    // Stability: Wait frames to ensure scene update propagation
    const waitFrames = useRef<number>(0);
    const isCapturing = useRef<boolean>(false);

    // Sync ref with store
    useEffect(() => {
        isRenderingRef.current = renderState.isRendering;
        
        if (renderState.isRendering) {
             // Initialize render sequence
             framesRef.current = [];
             isCapturing.current = false;
             waitFrames.current = 5; // Initial warm up delay
             
             if (renderState.mode === 'animation') {
                 frameIndex.current = 0;
                 setFrame(0);
             } else if (renderState.mode === 'random') {
                 const rnd = Math.floor(Math.random() * totalFrames);
                 frameIndex.current = rnd;
                 setFrame(rnd);
             } else {
                 // Still frame
                 frameIndex.current = currentFrame;
             }
        }
    }, [renderState.isRendering, renderState.mode, totalFrames, setFrame, currentFrame]);

    useFrame(() => {
        if (!isRenderingRef.current) return;
        if (isCapturing.current) return;

        // Decrease wait counter
        if (waitFrames.current > 0) {
            waitFrames.current--;
            // Force re-render during wait to ensure updates are flushed
            gl.render(scene, camera);
            return;
        }

        // Lock
        isCapturing.current = true;

        // Force render just in case
        gl.render(scene, camera);

        // Capture
        const dataUrl = gl.domElement.toDataURL('image/png'); // Capture raw first, process later

        // Process (Async)
        applyWatermark(dataUrl, renderState.aspectRatio, renderState.format).then(watermarkedUrl => {
            framesRef.current.push(watermarkedUrl);

            // Logic for next step
            if (renderState.mode === 'animation') {
                const nextFrame = frameIndex.current + 1;
                const progress = Math.round((nextFrame / (totalFrames + 1)) * 100); // Correct progress calculation
                
                updateRenderProgress(nextFrame, progress);

                if (nextFrame <= totalFrames) {
                    frameIndex.current = nextFrame;
                    setFrame(nextFrame);
                    // Wait 2 frames for scene to update after frame change
                    waitFrames.current = 2;
                    isCapturing.current = false;
                } else {
                    // Done
                    completeRender(framesRef.current);
                    isRenderingRef.current = false;
                    isCapturing.current = false;
                }
            } else {
                // Single frame modes done
                updateRenderProgress(frameIndex.current, 100);
                completeRender(framesRef.current);
                isRenderingRef.current = false;
                isCapturing.current = false;
            }
        });
    });

    return null;
};