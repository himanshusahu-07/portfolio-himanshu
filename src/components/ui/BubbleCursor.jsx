"use client";

import { useEffect } from 'react';

/**
 * BubbleCursorEffect Component
 * Implements the bubble cursor trail effect using a <canvas> element.
 * The imperative canvas logic is safely contained within a useEffect hook.
 */
export default function BubbleCursorEffect() {

  useEffect(() => {
    // --- Configuration and Initialization ---
    // Note: The original logic for options has been simplified, 
    // and fixed colors are used for Tailwind integration consistency.
    const element = document.body;
    const fillColor = 'rgba(59, 130, 246, 0.4)'; // Tailwind blue-500 with opacity
    const strokeColor = 'rgba(37, 99, 235, 0.8)'; // Tailwind blue-600
    
    let hasWrapperEl = false; // We default to body/fixed for this root component placement
    let width = window.innerWidth;
    let height = window.innerHeight;
    let cursor = { x: width / 2, y: height / 2 };
    let particles = [];
    let canvas, context, animationFrame;
    const canvImages = []; // Not used in this effect, but kept from original structure

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    // --- Particle Class (Now a standard JS function/constructor) ---
    function Particle(x, y) {
      const lifeSpan = Math.floor(Math.random() * 60 + 60);
      this.initialLifeSpan = lifeSpan;
      this.lifeSpan = lifeSpan;
      this.velocity = {
        x: (Math.random() < 0.5 ? -1 : 1) * (Math.random() / 10),
        y: -0.4 + Math.random() * -1,
      };
      this.position = { x: x, y: y };
      this.baseDimension = 4;

      this.update = function (context) {
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
        this.velocity.x += ((Math.random() < 0.5 ? -1 : 1) * 2) / 75;
        this.velocity.y -= Math.random() / 600;
        this.lifeSpan--;

        const scale =
          0.2 + (this.initialLifeSpan - this.lifeSpan) / this.initialLifeSpan;

        context.fillStyle = fillColor;
        context.strokeStyle = strokeColor;
        context.beginPath();
        
        // Original implementation used slightly different x offset logic, simplified for clarity here
        context.arc(
          this.position.x,
          this.position.y,
          this.baseDimension * scale,
          0,
          2 * Math.PI
        );

        context.stroke();
        context.fill();
        context.closePath();
      };
    }

    // --- Core Logic Functions ---

    function addParticle(x, y, img) {
      particles.push(new Particle(x, y, img));
    }
    
    function onMouseMove(e) {
      // Since this is attached to document.body, clientX/Y are sufficient.
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      addParticle(cursor.x, cursor.y);
    }

    function onTouchMove(e) {
      if (e.touches.length > 0) {
        for (let i = 0; i < e.touches.length; i++) {
          addParticle(
            e.touches[i].clientX,
            e.touches[i].clientY,
            canvImages[Math.floor(Math.random() * canvImages.length)]
          );
        }
      }
    }

    function onWindowResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function updateParticles() {
      if (particles.length === 0) {
        // Clear canvas only if it had particles previously
        if (!context) return; 
        context.clearRect(0, 0, width, height);
        return;
      }

      context.clearRect(0, 0, width, height);

      // Update and Draw
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(context);
      }

      // Remove dead particles
      for (let i = particles.length - 1; i >= 0; i--) {
        if (particles[i].lifeSpan < 0) {
          particles.splice(i, 1);
        }
      }
    }

    function loop() {
      updateParticles();
      animationFrame = requestAnimationFrame(loop);
    }
    
    function bindEvents() {
      element.addEventListener("mousemove", onMouseMove);
      element.addEventListener("touchmove", onTouchMove, { passive: true });
      element.addEventListener("touchstart", onTouchMove, { passive: true });
      window.addEventListener("resize", onWindowResize);
    }

    function destroy() {
      if (canvas && canvas.parentNode) {
        canvas.remove();
      }
      cancelAnimationFrame(animationFrame);
      element.removeEventListener("mousemove", onMouseMove);
      element.removeEventListener("touchmove", onTouchMove);
      element.removeEventListener("touchstart", onTouchMove);
      window.removeEventListener("resize", onWindowResize);
    }
    
    // --- INIT Functionality ---
    if (prefersReducedMotion.matches) {
      console.log(
        "Accessibility setting 'prefers-reduced-motion' enabled. Cursor effect skipped."
      );
      // Return a cleanup function that does nothing
      return () => {};
    }

    // 1. Create Canvas
    canvas = document.createElement("canvas");
    context = canvas.getContext("2d");

    // 2. Apply Styles
    canvas.style.top = "0px";
    canvas.style.left = "0px";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999999999";
    canvas.style.position = "fixed";
    
    // 3. Set Dimensions and Attach
    document.body.appendChild(canvas);
    canvas.width = width;
    canvas.height = height;

    // 4. Start Events and Loop
    bindEvents();
    loop();

    // --- END OF EFFECT LOGIC ---
    
    // Return the cleanup function, which runs when the component unmounts
    return destroy;

  }, []); // Empty dependency array ensures it runs only on mount and cleans up on unmount

  // Component renders nothing to the DOM
  return null;
}