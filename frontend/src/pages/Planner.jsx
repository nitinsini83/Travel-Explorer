import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Layout from '../components/layout/Layout';

const INITIAL_DAYS = {
    'day-1': { id: 'day-1', title: 'Day 1: Arrival & Explorer', itemIds: ['item-1', 'item-2'] },
    'day-2': { id: 'day-2', title: 'Day 2: Historical Tour', itemIds: ['item-3', 'item-4'] },
    'day-3': { id: 'day-3', title: 'Day 3: Nature Vibes', itemIds: ['item-5'] }
};

const ITEMS = {
    'item-1': { id: 'item-1', content: 'Check-in at Hotel Gracery', type: 'hotel', time: '14:00' },
    'item-2': { id: 'item-2', content: 'Dinner at Ichiran Ramen', type: 'restaurant', time: '19:00' },
    'item-3': { id: 'item-3', content: 'Senso-ji Temple', type: 'attraction', time: '09:00' },
    'item-4': { id: 'item-4', content: 'Tokyo Skytree Visit', type: 'attraction', time: '15:00' },
    'item-5': { id: 'item-5', content: 'Mount Fuji Day Trip', type: 'activity', time: '07:00' },
};

const TYPE_ICONS = {
    'hotel': { icon: 'hotel', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' },
    'restaurant': { icon: 'restaurant', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' },
    'attraction': { icon: 'photo_camera', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' },
    'activity': { icon: 'hiking', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' },
}

export default function Planner() {
    const [days, setDays] = useState(INITIAL_DAYS);

    const onDragEnd = result => {
        const { destination, source, draggableId } = result;
        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        const startDay = days[source.droppableId];
        const finishDay = days[destination.droppableId];

        // Same column
        if (startDay === finishDay) {
            const newItemIds = Array.from(startDay.itemIds);
            newItemIds.splice(source.index, 1);
            newItemIds.splice(destination.index, 0, draggableId);

            const newDay = { ...startDay, itemIds: newItemIds };
            setDays({ ...days, [newDay.id]: newDay });
            return;
        }

        // Moving between columns
        const startItemIds = Array.from(startDay.itemIds);
        startItemIds.splice(source.index, 1);
        const newStartDay = { ...startDay, itemIds: startItemIds };

        const finishItemIds = Array.from(finishDay.itemIds);
        finishItemIds.splice(destination.index, 0, draggableId);
        const newFinishDay = { ...finishDay, itemIds: finishItemIds };

        setDays({
            ...days,
            [newStartDay.id]: newStartDay,
            [newFinishDay.id]: newFinishDay
        });
    };

    return (
        <Layout>
            <main className="pt-24 pb-24 lg:pb-12 px-4 md:px-8 max-w-7xl mx-auto min-h-screen flex flex-col">
                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-on-surface flex items-center gap-2">
                            <span className="material-symbols-outlined text-4xl text-indigo-500">calendar_month</span>
                            Itinerary Builder
                        </h1>
                        <p className="text-on-surface-variant mt-1">Drag and drop items to seamlessly map out your perfect trip schedule.</p>
                    </div>
                    <button className="btn-primary rounded-full px-6 py-2.5 flex items-center gap-2 whitespace-nowrap self-start md:self-auto">
                        <span className="material-symbols-outlined">add</span> New Place
                    </button>
                </div>

                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-6 overflow-x-auto pb-4 flex-1 items-start minimal-scroll">
                        {Object.values(days).map((day) => (
                            <div key={day.id} className="min-w-[320px] max-w-[320px] bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-outline-variant/20 flex flex-col max-h-[70vh]">
                                <div className="p-4 border-b border-outline-variant/15 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50 rounded-t-2xl">
                                    <h2 className="font-bold font-headline text-lg text-on-surface">{day.title}</h2>
                                    <button className="text-slate-400 hover:text-slate-600"><span className="material-symbols-outlined">more_horiz</span></button>
                                </div>
                                <Droppable droppableId={day.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={`flex-1 p-4 space-y-3 overflow-y-auto transition-colors ${snapshot.isDraggingOver ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                                        >
                                            {day.itemIds.map((itemId, index) => {
                                                const item = ITEMS[itemId];
                                                const styleInfo = TYPE_ICONS[item.type];
                                                return (
                                                    <Draggable key={item.id} draggableId={item.id} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className={`p-4 bg-white dark:bg-slate-700 rounded-xl border ${snapshot.isDragging ? 'border-primary shadow-lg ring-2 ring-primary/20 scale-105' : 'border-outline-variant/30 shadow-sm'} flex items-start gap-3 transition-transform cursor-grab active:cursor-grabbing`}
                                                            >
                                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${styleInfo.color}`}>
                                                                    <span className="material-symbols-outlined text-[20px]">{styleInfo.icon}</span>
                                                                </div>
                                                                <div>
                                                                    <p className="font-semibold text-sm text-on-surface leading-tight mb-1">{item.content}</p>
                                                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{item.time}</p>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                )
                                            })}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                                <div className="p-3 border-t border-outline-variant/15">
                                    <button className="w-full py-2 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary hover:bg-primary-container/20 rounded-xl transition-colors">
                                        <span className="material-symbols-outlined text-[18px]">add</span> Add Item
                                    </button>
                                </div>
                            </div>
                        ))}

                        <div className="min-w-[320px] flex items-center justify-center border-2 border-dashed border-outline-variant/40 rounded-2xl max-h-[70vh] hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group">
                            <div className="flex flex-col items-center gap-2 p-8 text-slate-400 group-hover:text-primary transition-colors">
                                <span className="material-symbols-outlined text-4xl">add_circle</span>
                                <span className="font-bold">Add New Day</span>
                            </div>
                        </div>
                    </div>
                </DragDropContext>
            </main>
            <style jsx global>{`
                .minimal-scroll::-webkit-scrollbar {
                    height: 8px;
                }
                .minimal-scroll::-webkit-scrollbar-track {
                    background: transparent;
                }
                .minimal-scroll::-webkit-scrollbar-thumb {
                    background-color: rgba(156, 163, 175, 0.5);
                    border-radius: 20px;
                }
            `}</style>
        </Layout>
    );
}
