import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky } from '@react-three/drei';
import LatticeBox from './components/LatticeBox';
import WarehouseFrame from './components/WarehouseFrame';
import InfoPanel from './components/InfoPanel';
import FilterPanel from './components/FilterPanel';
import BoxDetailsPanel from './components/BoxDetailsPanel';
import BottomInfoPanels from './components/BottomInfoPanels';
import AxisHelper from './components/AxisHelper';
import WarehouseSelector from './components/WarehouseSelector';
import InfoButton from './components/buttons/InfoButton';
import FilterButton from './components/buttons/FilterButton';
import ShowPanelsButton from './components/buttons/ShowPanelsButton';
import { WAREHOUSE_CONFIG } from './utils/WarehouseConfig';
import ToastContainer from './components/ToastContainer';


export default function App() {
  const [selectedWarehouse, setSelectedWarehouse] = useState(1);
  // Handler for warehouse button click
  const handleWarehouseSelect = (whNum) => {
    setSelectedWarehouse(whNum);
    addToast(`Warehouse ${whNum} selected`, 'info');
  }; 
  const [selectedBox, setSelectedBox] = useState(false); // controls box effect only
  const [dialogVisible, setDialogVisible] = useState(false); // controls dialog visibility
  const [boxDetailsPosition, setBoxDetailsPosition] = useState(null); // null when not shown
  const [panelOpen, setPanelOpen] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(true);
  const [boxData, setBoxData] = useState([]);
  const [activeFilters, setActiveFilters] = useState({});
  const [viewMode, setViewMode] = useState('transparent'); // 'transparent' or 'hidden'
  const [dataSource, setDataSource] = useState('animation'); // 'animation' for the new system
  const [bottomPanelsVisible, setBottomPanelsVisible] = useState(true);
  const [showAllIndividualPanelsRef, setShowAllIndividualPanelsRef] = useState(null);

  // Animation state management
  const [allAnimationData, setAllAnimationData] = useState([]);
  const [currentBoxIndex, setCurrentBoxIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(200); // milliseconds between box additions
  const animationTimerRef = useRef(null);  

  // Toast notification state
  const [toasts, setToasts] = useState([]);
  // Toast notification functions
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    const newToast = { id, message, type };
    setToasts(prev => [...prev, newToast]);    
    // Auto-remove toast after 2 seconds (much shorter for fast animations)
    setTimeout(() => {
      removeToast(id);
    }, 2000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // View mode change handler
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  // Toggle bottom panels visibility
  const toggleBottomPanels = () => {
    setBottomPanelsVisible(!bottomPanelsVisible);
  };

  // Show all bottom panels (used by the show button)
  const showAllBottomPanels = () => {
    setBottomPanelsVisible(true);
    // Also restore any individually closed panels
    if (showAllIndividualPanelsRef) {
      showAllIndividualPanelsRef();
    }
  };

  // Callback to receive the showAllIndividualPanels function from BottomInfoPanels
  const handleShowAllPanelsRef = (showAllIndividualPanelsFunction) => {
    setShowAllIndividualPanelsRef(() => showAllIndividualPanelsFunction);
  };

  // Handler for box selection with fixed upper-right positioning (single-step)
  const handleBoxSelection = (box, threeEvent) => {
    setSelectedBox(box);
    const panelWidth = 200;
    const margin = 40;
    const topSpace = 10;
    const x = window.innerWidth - panelWidth - margin;
    const y = topSpace;
    setBoxDetailsPosition({ x, y });
    setDialogVisible(true);
  };

  // No processing needed - animation.json data is already processed from Excel

  // Load animation data from animation.json
  const loadAnimationData = async () => {
    try {
      console.log('Loading animation data from animation.json...');
      const response = await fetch('./animation.json');
      if (!response.ok) {
        throw new Error(`Failed to load animation data: ${response.status}`);
      }
      const data = await response.json();
      console.log(`Animation data loaded: ${data.length} boxes (already processed from Excel)`);
      
      setAllAnimationData(data);
      setDataSource('animation');
      addToast(`Loaded ${data.length} boxes for animation`, 'success');
      return data;
    } catch (error) {
      console.error('Error loading animation data:', error);
      addToast(`Error loading animation data: ${error.message}`, 'error');
      return [];
    }
  };

  // Start the progressive animation
  const startAnimation = () => {
    console.log(`Starting animation with ${allAnimationData.length} total boxes`);
    
    if (allAnimationData.length === 0) {
      addToast('No animation data loaded', 'warning');
      return;
    }
    
    // Clear any existing timer
    if (animationTimerRef.current) {
      clearTimeout(animationTimerRef.current);
      animationTimerRef.current = null;
    }
    
    setIsAnimating(true);
    setCurrentBoxIndex(0);
    setBoxData([]); // Clear existing boxes
    addToast('Animation started', 'info');
    
    // Start with first 3 boxes
    const initialBoxes = allAnimationData.slice(0, 3);
    console.log(`Initial batch: ${initialBoxes.length} boxes`);
    setBoxData(initialBoxes);
    setCurrentBoxIndex(3);
    
    // Start the animation loop
    console.log(`Starting animation loop with speed: ${animationSpeed}ms`);
    scheduleNextBatch(3);
  };

  // Schedule the next batch with proper state handling
  const scheduleNextBatch = (nextIndex) => {
    console.log(`Scheduling next batch at index ${nextIndex}, total data: ${allAnimationData.length}`);
    
    animationTimerRef.current = setTimeout(() => {
      console.log(`Executing batch at index ${nextIndex}`);
      
      // Check if animation should continue
      if (nextIndex >= allAnimationData.length) {
        console.log('Animation completed - reached end of data');
        setIsAnimating(false);
        addToast('Animation completed!', 'success');
        return;
      }

      const nextBatch = allAnimationData.slice(nextIndex, nextIndex + 3);
      console.log(`Next batch size: ${nextBatch.length}`);
      
      if (nextBatch.length > 0) {
        setBoxData(prevData => {
          console.log(`Adding ${nextBatch.length} boxes to existing ${prevData.length} boxes`);
          return [...prevData, ...nextBatch];
        });
        const newIndex = nextIndex + nextBatch.length;
        setCurrentBoxIndex(newIndex);
        
        // Only show toast every 100 boxes to reduce screen clutter
        if (newIndex % 300 === 0 || newIndex === 3) {
          addToast(`Added boxes (Total: ${newIndex.toLocaleString()})`, 'info');
        }
        
        // Schedule next batch
        scheduleNextBatch(newIndex);
      } else {
        console.log('Animation completed - no more boxes in batch');
        setIsAnimating(false);
        addToast('Animation completed!', 'success');
      }
    }, animationSpeed);
  };

  // Stop/pause the animation
  const stopAnimation = () => {
    setIsAnimating(false);
    if (animationTimerRef.current) {
      clearTimeout(animationTimerRef.current);
      animationTimerRef.current = null;
    }
    addToast('Animation stopped', 'warning');
  };

  // Reset animation to beginning
  const resetAnimation = () => {
    setIsAnimating(false);
    if (animationTimerRef.current) {
      clearTimeout(animationTimerRef.current);
      animationTimerRef.current = null;
    }
    setCurrentBoxIndex(0);
    setBoxData([]);
    addToast('Animation reset', 'info');
  };

  // Change animation speed
  const setSpeed = (newSpeed) => {
    setAnimationSpeed(newSpeed);
    addToast(`Animation speed set to ${newSpeed}ms per batch`, 'info');
  };

  // Filter logic function
  const applyFilters = (filters) => {
    setActiveFilters(filters);
  };

  // Function to check if a box matches the current filters
  const boxMatchesFilters = (box) => {
    // If no filters are active, show all boxes
    if (!activeFilters || Object.values(activeFilters).every(filter => !filter)) {
      return true;
    }

    // Check each filter condition with new field names
    if (activeFilters.binName &&
        !box.BinNo?.toLowerCase().includes(activeFilters.binName.toLowerCase())) {
      return false;
    }

    if (activeFilters.areaName &&
        box.OrchardCode !== activeFilters.areaName) {
      return false;
    }

    if (activeFilters.level &&
        box.level?.toString() !== activeFilters.level) {
      return false;
    }

    if (activeFilters.storedAt &&
        box.WeekofHarvest !== activeFilters.storedAt) {
      return false;
    }

    if (activeFilters.growerName &&
        box.Orchard !== activeFilters.growerName) {
      return false;
    }

    if (activeFilters.varietyName &&
        box.StorageTypeCode !== activeFilters.varietyName) {
      return false;
    }

    if (activeFilters.xPosition &&
        box.x?.toString() !== activeFilters.xPosition) {
      return false;
    }

    if (activeFilters.yPosition &&
        box.y?.toString() !== activeFilters.yPosition) {
      return false;
    }

    // New filter conditions for additional fields
    if (activeFilters.binDeliveryNo &&
        box.BinDeliveryNo !== activeFilters.binDeliveryNo) {
      return false;
    }

    if (activeFilters.blockCode &&
        box.BlockCode !== activeFilters.blockCode) {
      return false;
    }

    if (activeFilters.subdivCode &&
        box.SubdivCode !== activeFilters.subdivCode) {
      return false;
    }

    if (activeFilters.harvestDate &&
        box.HarvestDate !== activeFilters.harvestDate) {
      return false;
    }

    if (activeFilters.maturityCode &&
        box.MaturityCode !== activeFilters.maturityCode) {
      return false;
    }

    return true;
  };

  // Auto-start animation when data is loaded
  useEffect(() => {
    if (allAnimationData.length > 0 && currentBoxIndex === 0 && !isAnimating) {
      // Auto-start animation when data is first loaded
      setTimeout(() => {
        startAnimation();
      }, 1000);
    }
  }, [allAnimationData]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load animation data on startup
  useEffect(() => {
    loadAnimationData();
  }, []);

  // Cleanup animation timer on unmount
  useEffect(() => {
    return () => {
      if (animationTimerRef.current) {
        clearTimeout(animationTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (Array.isArray(boxData) && boxData.length > 0) {
      localStorage.setItem('warehouseBoxData', JSON.stringify(boxData));
    } else if (boxData.length === 0) {
    }
  }, [boxData]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      
      
      <WarehouseSelector selectedWarehouse={selectedWarehouse} onSelect={handleWarehouseSelect} />      
      <InfoButton onClick={() => setPanelOpen(true)} />      
      <FilterButton onClick={() => {
        setFilterPanelOpen(true);
        if (!bottomPanelsVisible) {
          setBottomPanelsVisible(true);
        }
      }} />      
      <ShowPanelsButton onClick={showAllBottomPanels} />      
      <InfoPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        addToast={addToast}
        // Animation control props
        allAnimationData={allAnimationData}
        currentBoxIndex={currentBoxIndex}
        isAnimating={isAnimating}
        animationSpeed={animationSpeed}
        startAnimation={startAnimation}
        stopAnimation={stopAnimation}
        resetAnimation={resetAnimation}
        setSpeed={setSpeed}
        loadAnimationData={loadAnimationData}
      />      
      <FilterPanel
        open={filterPanelOpen}
        onClose={() => setFilterPanelOpen(false)}
        boxData={boxData}
        onFilterApply={applyFilters}
        onViewModeChange={handleViewModeChange}
        addToast={addToast}
      />      
      {/* Box details panel (fixed top-right) */}
      {dialogVisible && boxDetailsPosition && (
        <BoxDetailsPanel
          selectedBox={selectedBox}
          position={boxDetailsPosition}
          onClose={() => {
            setDialogVisible(false);
            setBoxDetailsPosition(null);
          }}
        />
      )}
      
      <BottomInfoPanels 
        boxData={boxData}
        isVisible={bottomPanelsVisible}
        onToggleVisibility={toggleBottomPanels}
        onShowAllPanels={handleShowAllPanelsRef}
      />
      <ToastContainer toasts={toasts} removeToast={removeToast} />


      <Canvas
        camera={{ position: [30, 20, 30], fov: 60 }}
        style={{ width: '100vw', height: '100vh' }}
        shadows
      >
          <Sky sunPosition={[100, 50, 100]} />
          <ambientLight intensity={1.5} /> {/* Reduced ambient light to make particle lights more visible on vertical surfaces */}        
          <AxisHelper />
          <WarehouseFrame />      
          <LatticeBox
            selectedBox={selectedBox}
            setSelectedBox={handleBoxSelection}
            boxData={boxData}
            boxMatchesFilters={boxMatchesFilters}
            viewMode={viewMode}
          />        
         
          <OrbitControls />
      </Canvas>        
    </div>
  );
}