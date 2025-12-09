import React, { useState, useEffect, useRef } from 'react';

// --- 1. TerminalQuote Component (The core visual element) ---

const TerminalQuote = () => {
  const quoteRef = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);
  
  // State for sequential typing
  const [typedQuote, setTypedQuote] = useState('');
  const [typedAuthor, setTypedAuthor] = useState('');
  const [isQuoteComplete, setIsQuoteComplete] = useState(false); 
  const [showCursor, setShowCursor] = useState(true); // State for blinking cursor

  // UPDATED QUOTE AND AUTHOR
  const FULL_QUOTE_TEXT = 'DData science isn\'t about the quantity of data but rather the quality';
  // Corrected source name
  const AUTHOR_TEXT = '/Source -> Joo Ann Lee';

  // Timing Constants
  const SLIDE_ANIMATION_DURATION_MS = 1000;
  const TYPING_START_DELAY_MS = SLIDE_ANIMATION_DURATION_MS + 300;
  const getNaturalSpeed = (min = 30, max = 90) => Math.floor(Math.random() * (max - min + 1)) + min;


  // Intersection Observer for Scroll Reveal (Same logic)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          observer.unobserve(entry.target);
        }
      },
      { root: null, rootMargin: '0px', threshold: 0.1 }
    );

    if (quoteRef.current) {
      observer.observe(quoteRef.current);
    }

    return () => {
      if (quoteRef.current) {
        // eslint-disable-next-line
        observer.unobserve(quoteRef.current);
      }
    };
  }, []);

  // 1. Quote Typewriter Effect Logic
  useEffect(() => {
    if (isRevealed) {
      const typeStartTimer = setTimeout(() => {
        let i = 0;
        
        const typeNextCharacter = () => {
            if (i < FULL_QUOTE_TEXT.length) {
                setTypedQuote(prev => prev + FULL_QUOTE_TEXT.charAt(i));
                i++;
                setTimeout(typeNextCharacter, getNaturalSpeed(40, 100)); // Slightly slower for terminal feel
            } else {
                setIsQuoteComplete(true); 
            }
        };
        typeNextCharacter(); 
      }, TYPING_START_DELAY_MS);
      
      return () => clearTimeout(typeStartTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRevealed]); 

  // 2. Author Typewriter Effect Logic
  useEffect(() => {
    if (isQuoteComplete) {
        let j = 0;

        const typeNextAuthorCharacter = () => {
            if (j < AUTHOR_TEXT.length) {
                setTypedAuthor(prev => prev + AUTHOR_TEXT.charAt(j));
                j++;
                setTimeout(typeNextAuthorCharacter, getNaturalSpeed(20, 50));
            }
        };

        const authorStartDelay = setTimeout(typeNextAuthorCharacter, 500);
        return () => clearTimeout(authorStartDelay);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isQuoteComplete]);
  
  // 3. Blinking Cursor Effect
  useEffect(() => {
    if (isRevealed) {
      const cursorInterval = setInterval(() => {
        setShowCursor(prev => !prev);
      }, 500); // Blink every 500ms

      // Stop blinking once all text is typed
      if (isQuoteComplete && typedAuthor.length === AUTHOR_TEXT.length) {
          clearInterval(cursorInterval);
          setShowCursor(false); // Optionally hide or leave visible
      }
      
      return () => clearInterval(cursorInterval);
    }
  }, [isRevealed, isQuoteComplete, typedAuthor.length, AUTHOR_TEXT.length]);


  
  // Helper function to apply dynamic classes to parts of the typed quote
  const renderQuote = (text) => {
    // New keywords: "data science", "quantity", "quality"
    const accentKeywords = ['data science', 'quantity', 'quality'];

    // Regex to split by the accent keywords, case-insensitive, preserving the delimiters
    const parts = text.split(/(\bdata science\b|\bquantity\b|\bquality\b)/gi);
    
    // Default (Light) Accent: text-yellow-600. Dark: text-yellow-300
    const accentClass = `text-yellow-600 dark:text-yellow-300 font-bold`;

    return parts.map((part, index) => {
        // Check if the current part (trimmed) matches any of the accent keywords
        const isAccent = accentKeywords.includes(part.toLowerCase().trim());
        if (isAccent) {
            return <span key={index} className={accentClass}>{part}</span>;
        }
        return part;
    });
  };

  // Inline style for the custom slide-up transition
  const terminalStyle = {
    // Standard Tailwind classes handle all positioning and visuals
    transition: `transform ${SLIDE_ANIMATION_DURATION_MS / 1000}s ease-out, opacity 0.5s`,
    opacity: isRevealed ? 1 : 0,
    transform: isRevealed ? 'translateY(0)' : 'translateY(40px)', // Slide up 40px
  };

  // Tailwind Class Composition:
  const terminalBoxClasses = `
    // Layout and Sizing
    mx-auto max-w-2xl w-full p-6 md:p-8 rounded-lg shadow-inner relative
    
    // Default (Light Mode) Colors
     text-gray-800 

    // Dark Mode Colors
    dark:bg-trasnparent dark:text-purple-400
    text-shadow-lg 
  `;

  const quoteTextClasses = `
    text-xl font-mono leading-relaxed tracking-wider whitespace-pre-wrap text-shadow
  `;

  const authorClasses = `
    mt-4 text-sm font-mono flex justify-end 
    // Default (Light Mode) Text: Blue-700. Dark: Blue-400
    text-blue-700 dark:text-blue-400
  `;
  
  const cursorClasses = `
    inline-block w-3 h-5 -mb-1 ml-1 
    bg-cyan-400 dark:bg-cyan-400 
    transition-opacity duration-150
  `;

  return (
    <div className="mx-auto max-w-4xl" style={terminalStyle} ref={quoteRef}>
      <div className={terminalBoxClasses}>
          
          <div className={quoteTextClasses}>
            {renderQuote(typedQuote)}
            {/* Blinking cursor appears at the end of the quote text */}
            {(showCursor && typedAuthor.length === 0) && (
              <span className={cursorClasses} style={{ opacity: showCursor ? 1 : 0 }}></span>
            )}
          </div>
          
          <div className={authorClasses}>
            {typedAuthor}
            {/* Blinking cursor appears at the end of the author text */}
            {(showCursor && typedAuthor.length > 0 && typedAuthor.length < AUTHOR_TEXT.length) && (
              <span className={cursorClasses} style={{ opacity: showCursor ? 1 : 0 }}></span>
            )}
          </div>
      </div>
    </div>
  );
};


// --- 4. Main App Component (Simple Wrapper) ---

// This wrapper defines the base colors for light and dark mode for the entire page.
const AppWrapperClasses = `
  min-h-auto flex items-center justify-center p-5
  
  // DEFAULT (Light Mode): Light background, dark text
  bg-transparent text-gray-800 dark:text-white
  font-sans
`;

const App = () => {
    // To demonstrate the dark theme, we apply the 'dark' class to the container.
    // In a real application, this class would be on the <html> element.
    return (
      <div className={`${AppWrapperClasses} dark`}> 
          <TerminalQuote />
      </div>
    );
}

export default App;