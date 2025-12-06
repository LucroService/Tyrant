
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Target, Link as LinkIcon, Download, Check, Trash2, ZoomIn, ZoomOut, Maximize, MousePointer2, Hand } from 'lucide-react';
import { FlowNode } from '../types';

export const FlowchartView: React.FC = () => {
    const { 
        flowNodes, 
        flowEdges, 
        addFlowNode, 
        updateFlowNodePosition, 
        addFlowEdge, 
        deleteFlowNode, 
        deleteFlowEdge,
        updateFlowNodeLabel,
        projects,
        linkNodeToProject,
        toggleNodeStatus
    } = useApp();

    // --- Viewport State (Camera) ---
    const [viewport, setViewport] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [isPanning, setIsPanning] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

    // --- Interaction State ---
    const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
    // Drag offset agora é relativo ao nó, não à tela
    const [nodeDragOffset, setNodeDragOffset] = useState({ x: 0, y: 0 });

    // Estado para criar conexões (Linha temporária)
    const [tempConnection, setTempConnection] = useState<{
        sourceId: string;
        startX: number;
        startY: number;
        currWorldX: number;
        currWorldY: number;
    } | null>(null);

    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
    
    // Modal de Importação/Link
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [nodeToLink, setNodeToLink] = useState<string | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);

    // --- Helpers de Coordenadas (Screen Space -> World Space) ---

    const getScreenCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
        let clientX, clientY;
        if ('touches' in e) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = (e as React.MouseEvent).clientX;
            clientY = (e as React.MouseEvent).clientY;
        }
        
        const container = containerRef.current;
        if (!container) return { x: 0, y: 0 };
        
        const rect = container.getBoundingClientRect();
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const toWorldCoordinates = (screenX: number, screenY: number) => {
        return {
            x: (screenX - viewport.x) / zoom,
            y: (screenY - viewport.y) / zoom
        };
    };

    // --- Actions ---

    const handleZoom = (delta: number) => {
        setZoom(prev => Math.min(Math.max(prev + delta, 0.2), 3));
    };

    const handleResetView = () => {
        setViewport({ x: 0, y: 0 });
        setZoom(1);
    };

    const handleAddNode = () => {
        const container = containerRef.current;
        if (!container) return;
        
        // Adiciona no centro da tela atual (World Space)
        const centerX = (container.clientWidth / 2 - viewport.x) / zoom;
        const centerY = (container.clientHeight / 2 - viewport.y) / zoom;

        addFlowNode({
            type: 'goal',
            label: 'Nova Estratégia',
            x: centerX - 90, // Centraliza o nó
            y: centerY - 45,
            status: 'pending'
        });
    };

    const handleImportProject = (projectId: string) => {
        const project = projects.find(p => p.id === projectId);
        if (!project) return;

        if (nodeToLink) {
            linkNodeToProject(nodeToLink, projectId);
            setNodeToLink(null);
        } else {
            const container = containerRef.current;
            // Centro da tela
            const centerX = container ? (container.clientWidth / 2 - viewport.x) / zoom : 100;
            const centerY = container ? (container.clientHeight / 2 - viewport.y) / zoom : 100;

            addFlowNode({
                type: 'goal',
                label: project.name,
                x: centerX - 90,
                y: centerY - 45,
                status: project.status === 'Concluído' ? 'done' : 'active',
                projectId: project.id
            });
        }
        setShowProjectModal(false);
    };

    const openLinkModal = (nodeId?: string) => {
        setNodeToLink(nodeId || null);
        setShowProjectModal(true);
    };

    // --- Event Handlers ---

    // 1. Mouse Wheel Zoom
    const handleWheel = (e: React.WheelEvent) => {
        // Se pressionar Ctrl ou Trackpad pinch
        if (e.ctrlKey || Math.abs(e.deltaY) < 50) { 
            e.preventDefault(); // Evita scroll da página se possível
            const scaleAmount = -e.deltaY * 0.001;
            const newZoom = Math.min(Math.max(zoom + scaleAmount, 0.2), 3);
            
            // Zoom towards mouse pointer logic (Simple center zoom for robustness first)
            // Para fazer zoom no mouse, precisaríamos ajustar o viewport.x/y baseado na posição do mouse.
            // Implementação simplificada:
            setZoom(newZoom);
        } else {
            // Pan normal com scroll (Shift para horizontal)
            if (e.shiftKey) {
                 setViewport(prev => ({ ...prev, x: prev.x - e.deltaY }));
            } else {
                 setViewport(prev => ({ ...prev, y: prev.y - e.deltaY }));
            }
        }
    };

    // 2. Start Dragging Node
    const handleNodeMouseDown = (e: React.MouseEvent | React.TouchEvent, id: string, nodeX: number, nodeY: number) => {
        e.stopPropagation();
        const screen = getScreenCoordinates(e);
        const world = toWorldCoordinates(screen.x, screen.y);
        
        setDraggingNodeId(id);
        // Offset é a diferença entre onde cliquei no mundo e a posição do nó no mundo
        setNodeDragOffset({ x: world.x - nodeX, y: world.y - nodeY });
    };

    // 3. Start Connection
    const handlePortDown = (e: React.MouseEvent | React.TouchEvent, nodeId: string, isRightSide: boolean) => {
        e.stopPropagation();
        e.preventDefault();

        const screen = getScreenCoordinates(e);
        const world = toWorldCoordinates(screen.x, screen.y);
        
        const node = flowNodes.find(n => n.id === nodeId);
        if (!node) return;

        const startX = isRightSide ? node.x + 180 : node.x;
        const startY = node.y + 45;

        setTempConnection({
            sourceId: nodeId,
            startX,
            startY,
            currWorldX: world.x,
            currWorldY: world.y
        });
    };

    // 4. Global Down (Start Pan)
    const handleGlobalDown = (e: React.MouseEvent | React.TouchEvent) => {
        // Se clicou no fundo
        const screen = getScreenCoordinates(e);
        setIsPanning(true);
        setLastMousePos(screen);
    };

    // 5. Global Move (Pan, Drag Node, Drag Connection)
    const handleGlobalMove = (e: React.MouseEvent | React.TouchEvent) => {
        const screen = getScreenCoordinates(e);
        const world = toWorldCoordinates(screen.x, screen.y);

        // A. Panning (Movendo a Câmera)
        if (isPanning) {
            e.preventDefault();
            const deltaX = screen.x - lastMousePos.x;
            const deltaY = screen.y - lastMousePos.y;
            
            setViewport(prev => ({
                x: prev.x + deltaX,
                y: prev.y + deltaY
            }));
            setLastMousePos(screen);
            return;
        }

        // B. Dragging Node
        if (draggingNodeId) {
            e.preventDefault();
            // Nova posição do nó = Posição atual do mouse no mundo - Offset original
            const newX = world.x - nodeDragOffset.x;
            const newY = world.y - nodeDragOffset.y;
            updateFlowNodePosition(draggingNodeId, newX, newY);
            return;
        }

        // C. Creating Connection
        if (tempConnection) {
            e.preventDefault();
            setTempConnection(prev => prev ? { ...prev, currWorldX: world.x, currWorldY: world.y } : null);
        }
    };

    // 6. Global Up
    const handleGlobalUp = (e: React.MouseEvent | React.TouchEvent) => {
        if (tempConnection) {
            // Hit Test Simulado para Portas
            // Como as portas são elementos DOM, podemos usar elementFromPoint
            let clientX, clientY;
            if ('changedTouches' in e) {
                clientX = e.changedTouches[0].clientX;
                clientY = e.changedTouches[0].clientY;
            } else {
                clientX = (e as React.MouseEvent).clientX;
                clientY = (e as React.MouseEvent).clientY;
            }

            const elementUnder = document.elementFromPoint(clientX, clientY);
            const targetPort = elementUnder?.closest('[data-port-id]');
            
            if (targetPort) {
                const targetId = targetPort.getAttribute('data-node-id');
                if (targetId && targetId !== tempConnection.sourceId) {
                    addFlowEdge(tempConnection.sourceId, targetId);
                }
            }
        }

        setIsPanning(false);
        setDraggingNodeId(null);
        setTempConnection(null);
    };

    // --- Rendering ---

    const renderEdges = () => {
        const allEdges = [...flowEdges];
        
        // Linha temporária
        let tempPath = null;
        if (tempConnection) {
            const { startX, startY, currWorldX, currWorldY } = tempConnection;
            const dist = Math.sqrt(Math.pow(currWorldX - startX, 2) + Math.pow(currWorldY - startY, 2)) * 0.5;
            tempPath = `M ${startX} ${startY} C ${startX + dist} ${startY}, ${currWorldX - dist} ${currWorldY}, ${currWorldX} ${currWorldY}`;
        }

        const renderedEdges = flowEdges.map(edge => {
            const start = flowNodes.find(n => n.id === edge.source);
            const end = flowNodes.find(n => n.id === edge.target);

            if (!start || !end) return null;

            const x1 = start.x + 180;
            const y1 = start.y + 45;
            const x2 = end.x;
            const y2 = end.y + 45;

            const dist = Math.abs(x2 - x1) * 0.5;
            const path = `M ${x1} ${y1} C ${x1 + dist} ${y1}, ${x2 - dist} ${y2}, ${x2} ${y2}`;
            
            // Ponto médio para botão delete (Bézier cubic midpoint approximation)
            // T = 0.5
            const cp1x = x1 + dist;
            const cp2x = x2 - dist;
            // Formula B(t) para t=0.5
            const midX = 0.125*x1 + 0.375*cp1x + 0.375*cp2x + 0.125*x2;
            const midY = 0.125*y1 + 0.375*y1 + 0.375*y2 + 0.125*y2;

            const isHovered = hoveredEdgeId === edge.id;

            return (
                <g key={edge.id} onMouseEnter={() => setHoveredEdgeId(edge.id)} onMouseLeave={() => setHoveredEdgeId(null)}>
                    {/* Hitbox invisível grossa */}
                    <path d={path} stroke="transparent" strokeWidth={20 / zoom} fill="none" className="cursor-pointer" />
                    
                    {/* Linha visível */}
                    <path 
                        d={path} 
                        stroke={isHovered ? "#EF4444" : "rgb(var(--color-primary))"} 
                        strokeWidth={2} 
                        fill="none" 
                        vectorEffect="non-scaling-stroke" // Mantém a espessura visual mesmo com zoom? Não, queremos scale no SVG.
                        className={!isHovered ? "animate-pulse" : ""}
                        style={{ filter: isHovered ? 'drop-shadow(0 0 5px red)' : 'drop-shadow(0 0 2px rgb(var(--color-primary)))' }}
                    />

                    {isHovered && (
                        <foreignObject x={midX - 12} y={midY - 12} width="24" height="24">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteFlowEdge(edge.id);
                                }}
                                className="w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform border border-white/20"
                                style={{ transform: `scale(${1/zoom})` }} // Compensa o zoom para o botão não ficar gigante/minúsculo? Opcional
                            >
                                <X size={14} />
                            </button>
                        </foreignObject>
                    )}
                </g>
            );
        });

        return (
            <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                {renderedEdges}
                {tempPath && (
                    <path 
                        d={tempPath} 
                        stroke="rgb(var(--color-primary))" 
                        strokeWidth={2} 
                        strokeDasharray="5,5" 
                        fill="none" 
                        opacity="0.8"
                    />
                )}
            </svg>
        );
    };

    return (
        <div 
            ref={containerRef}
            className="h-[calc(100vh-140px)] w-full bg-[#030303] relative overflow-hidden rounded-xl border border-nexus-border group select-none touch-none"
            onMouseDown={handleGlobalDown}
            onTouchStart={handleGlobalDown}
            onMouseMove={handleGlobalMove}
            onTouchMove={handleGlobalMove}
            onMouseUp={handleGlobalUp}
            onTouchEnd={handleGlobalUp}
            onMouseLeave={handleGlobalUp}
            onWheel={handleWheel}
            style={{ cursor: isPanning ? 'grabbing' : draggingNodeId ? 'grabbing' : 'default' }}
        >
            {/* 
               World Container 
               Este div aplica o Zoom e o Pan em todo o conteúdo (Nodes, Edges, Grid)
            */}
            <div 
                className="absolute origin-top-left transition-transform duration-75 ease-out will-change-transform"
                style={{ 
                    transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${zoom})`,
                    width: '100%',
                    height: '100%'
                }}
            >
                {/* Infinite Grid Background */}
                {/* O Grid precisa ser enorme ou repetitivo. Usando background-image no parent fixed seria melhor para performance, 
                    mas para ele dar zoom junto, colocamos aqui ou calculamos background-size dinâmico. 
                    Melhor abordagem para "Infinite Canvas": Aplicar background no container pai (fixed) e mover a posição.
                */}
            </div>

            {/* Grid fixo no container pai, mas movido via CSS para performance */}
            <div className="absolute inset-0 pointer-events-none" 
                style={{ 
                    backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', 
                    backgroundSize: `${24 * zoom}px ${24 * zoom}px`, // Grid escala
                    backgroundPosition: `${viewport.x}px ${viewport.y}px`, // Grid move
                    opacity: 0.3
                }}>
            </div>

            {/* Conteúdo Real (Transformado) */}
            <div 
                 className="absolute top-0 left-0 w-full h-full origin-top-left pointer-events-none"
                 style={{ transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${zoom})` }}
            >
                {/* Hint Text (Fixo no mundo 0,0 ou relativo?) Se não tiver nós, mostra no centro da tela */}
                {flowNodes.length === 0 && (
                     <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center opacity-40 w-[500px] text-center">
                        <Target size={64} className="text-nexus-primary mb-4 animate-pulse" />
                        <p className="text-gray-400 font-mono text-sm tracking-widest text-[20px]">QUADRO TÁTICO VAZIO</p>
                        <p className="text-gray-500 text-sm mt-2">Arraste o fundo para mover. Use Scroll para Zoom.</p>
                    </div>
                )}

                {/* SVG Layer (Edges) */}
                {renderEdges()}

                {/* Nodes Layer */}
                {flowNodes.map(node => {
                    const linkedProject = projects.find(p => p.id === node.projectId);
                    const isDone = linkedProject ? linkedProject.status === 'Concluído' : node.status === 'done';
                    const isDragging = draggingNodeId === node.id;

                    return (
                        <div
                            key={node.id}
                            className={`absolute w-[180px] bg-nexus-card/95 backdrop-blur-xl border rounded-lg flex flex-col shadow-2xl transition-shadow pointer-events-auto
                                ${isDragging ? 'cursor-grabbing scale-105 shadow-[0_0_25px_rgba(var(--color-primary),0.3)] z-50' : 'cursor-grab'}
                                ${isDone 
                                    ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.2)]' 
                                    : 'border-nexus-border hover:border-nexus-primary/50'
                                }
                            `}
                            style={{ left: node.x, top: node.y }}
                            onMouseDown={(e) => handleNodeMouseDown(e, node.id, node.x, node.y)}
                            onTouchStart={(e) => handleNodeMouseDown(e, node.id, node.x, node.y)}
                        >
                            {/* Header do Nó */}
                            <div className={`h-8 border-b flex items-center justify-between px-3 rounded-t-lg transition-colors ${
                                isDone ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/5'
                            }`}>
                                <div className="flex gap-2 items-center">
                                    <div className={`w-2 h-2 rounded-full ${isDone ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                                    {node.projectId && <LinkIcon size={10} className="text-nexus-primary" />}
                                </div>
                                
                                <div className="flex gap-1">
                                    <button 
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onTouchStart={(e) => e.stopPropagation()}
                                        onClick={() => toggleNodeStatus(node.id)}
                                        className={`p-1 rounded hover:bg-white/10 ${isDone ? 'text-green-500' : 'text-gray-500 hover:text-green-400'}`}
                                        title={isDone ? "Reabrir" : "Concluir"}
                                    >
                                        <Check size={14} strokeWidth={3} />
                                    </button>
                                    <button 
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onTouchStart={(e) => e.stopPropagation()}
                                        onClick={() => deleteFlowNode(node.id)}
                                        className="p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-500"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Conteúdo do Nó */}
                            <div className="p-4 flex-1 flex flex-col justify-center min-h-[50px] relative group">
                                {editingNodeId === node.id ? (
                                    <input 
                                        type="text"
                                        autoFocus
                                        value={node.label}
                                        onChange={(e) => updateFlowNodeLabel(node.id, e.target.value)}
                                        onBlur={() => setEditingNodeId(null)}
                                        onKeyDown={(e) => e.key === 'Enter' && setEditingNodeId(null)}
                                        className="bg-nexus-dark border border-nexus-primary text-xs text-white p-1.5 rounded w-full outline-none shadow-inner"
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onTouchStart={(e) => e.stopPropagation()}
                                    />
                                ) : (
                                    <div 
                                        className={`text-sm font-bold text-center break-words leading-tight ${isDone ? 'text-green-400 decoration-green-500/50 line-through decoration-2' : 'text-gray-200'}`}
                                        onDoubleClick={() => setEditingNodeId(node.id)}
                                    >
                                        {node.label}
                                    </div>
                                )}
                                
                                {/* Link Button (Hover) */}
                                {!node.projectId && (
                                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                                        <button 
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onTouchStart={(e) => e.stopPropagation()}
                                            onClick={() => openLinkModal(node.id)}
                                            className="p-1.5 bg-nexus-dark border border-nexus-border rounded-full text-nexus-primary hover:text-white shadow-lg text-[10px]"
                                            title="Vincular a Projeto"
                                        >
                                            <LinkIcon size={12} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* --- Portas de Conexão --- */}
                            <div 
                                data-port-id="left"
                                data-node-id={node.id}
                                className="absolute -left-3 top-[45px] w-6 h-6 flex items-center justify-center cursor-crosshair z-20 group/port"
                                onMouseDown={(e) => handlePortDown(e, node.id, false)}
                                onTouchStart={(e) => handlePortDown(e, node.id, false)}
                            >
                                <div className={`w-3 h-3 rounded-full border-2 transition-all duration-300 bg-nexus-dark border-nexus-primary group-hover/port:bg-nexus-primary group-hover/port:scale-125`}></div>
                            </div>

                            <div 
                                data-port-id="right"
                                data-node-id={node.id}
                                className="absolute -right-3 top-[45px] w-6 h-6 flex items-center justify-center cursor-crosshair z-20 group/port"
                                onMouseDown={(e) => handlePortDown(e, node.id, true)}
                                onTouchStart={(e) => handlePortDown(e, node.id, true)}
                            >
                                <div className={`w-3 h-3 rounded-full border-2 transition-all duration-300 bg-nexus-dark border-nexus-primary group-hover/port:bg-nexus-primary group-hover/port:scale-125`}></div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* --- UI Controls (Fixed Overlay) --- */}
            
            {/* Toolbar Top Left */}
            <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2 pointer-events-auto">
                <button 
                    onClick={handleAddNode}
                    className="flex items-center gap-2 bg-nexus-card border border-nexus-border hover:border-nexus-primary text-gray-200 px-4 py-2 rounded-lg font-bold shadow-lg transition-all hover:shadow-[0_0_15px_rgba(var(--color-primary),0.2)] active:scale-95"
                >
                    <Plus size={16} className="text-nexus-primary" /> <span className="hidden sm:inline">Adicionar Nó</span>
                </button>
                
                <button 
                    onClick={() => openLinkModal()}
                    className="flex items-center gap-2 bg-nexus-dark border border-nexus-border hover:border-nexus-primary text-gray-300 px-4 py-2 rounded-lg font-medium transition-all active:scale-95"
                >
                    <Download size={16} /> <span className="hidden sm:inline">Importar Meta</span>
                </button>
            </div>

            {/* Zoom Controls Bottom Right */}
            <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-2 pointer-events-auto bg-nexus-dark/90 backdrop-blur rounded-lg border border-nexus-border p-1.5 shadow-xl">
                 <button onClick={() => handleZoom(0.2)} className="p-2 hover:bg-white/10 rounded text-gray-300 hover:text-white" title="Zoom In"><ZoomIn size={20} /></button>
                 <button onClick={handleResetView} className="p-2 hover:bg-white/10 rounded text-gray-300 hover:text-nexus-primary" title="Reset View"><Maximize size={20} /></button>
                 <button onClick={() => handleZoom(-0.2)} className="p-2 hover:bg-white/10 rounded text-gray-300 hover:text-white" title="Zoom Out"><ZoomOut size={20} /></button>
                 <div className="h-[1px] bg-nexus-border my-0.5"></div>
                 <div className="p-2 text-xs font-mono text-center text-nexus-primary">{Math.round(zoom * 100)}%</div>
            </div>

            {/* Help Text Bottom Left */}
            <div className="absolute bottom-6 left-6 z-10 pointer-events-none opacity-50 hidden md:block">
                 <div className="flex items-center gap-2 text-xs text-gray-500 bg-black/40 px-3 py-1.5 rounded-full border border-white/5">
                     <MousePointer2 size={12} /> Arraste Nós
                     <span className="mx-1">|</span>
                     <Hand size={12} /> Arraste Fundo para Mover
                     <span className="mx-1">|</span>
                     Scroll para Zoom
                 </div>
            </div>

            {/* Project Selection Modal */}
            {showProjectModal && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={() => setShowProjectModal(false)}>
                    <div className="bg-[#0a0a0a] border border-nexus-border w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-slide-up" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-nexus-border bg-nexus-card/50 flex justify-between items-center">
                            <h3 className="text-white font-bold flex items-center gap-2">
                                <Target size={18} className="text-nexus-primary" /> Vincular Meta Real
                            </h3>
                            <button onClick={() => setShowProjectModal(false)}><X size={18} className="text-gray-500 hover:text-white" /></button>
                        </div>
                        <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-2 bg-[#050505]">
                            {projects.length === 0 ? (
                                <p className="text-gray-500 text-center py-8 text-xs">Nenhum projeto ativo no Planner.</p>
                            ) : (
                                <div className="space-y-1">
                                    {projects.map(p => (
                                        <button
                                            key={p.id}
                                            onClick={() => handleImportProject(p.id)}
                                            className="w-full text-left p-3 rounded-lg hover:bg-white/5 border border-transparent hover:border-nexus-border flex justify-between items-center group transition-colors"
                                        >
                                            <div>
                                                <div className="text-sm text-gray-200 font-bold group-hover:text-nexus-primary transition-colors">{p.name}</div>
                                                <div className="text-[10px] text-gray-500 font-mono mt-0.5">{p.status} • {p.priority}</div>
                                            </div>
                                            {p.status === 'Concluído' && <Check size={16} className="text-green-500" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
