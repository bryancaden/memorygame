import React, { useState } from 'react';
import { Palace, Room, PalaceItem, SpacedCard } from '../types';
import { Map, Plus, Trash2, Home, Sparkles, BookOpen, Layers, Edit, Eye, Compass, Award } from 'lucide-react';

export const ZODIAC_PALACE_TEMPLATE: Palace = {
  id: 'palace_zodiac_golden',
  name: '👑 十二生肖黃金記憶宮殿',
  theme: 'creator',
  rooms: [
    {
      id: 'zodiac_room_rat',
      name: '01. 子鼠秘寶庫 🐭',
      description: '【定位點：老鼠】老鼠穿梭在裝滿發光乳酪積木的迷宮中。適合記憶第 1 個知識點。',
      items: [
        {
          id: 'zodiac_item_rat_1',
          name: '黃金乳酪積木',
          associationText: '一隻金光閃閃的樂高小老鼠正咬著一塊巨大的黃色乳酪積木。第1順位，任何你要記的第1個單字，都要想像被這隻貪吃的老鼠一口吞下！',
          locationX: 50,
          locationY: 50,
          legoPart: 'brick-yellow'
        }
      ]
    },
    {
      id: 'zodiac_room_ox',
      name: '02. 丑牛耕耘殿 🐮',
      description: '【定位點：老牛】石牛踩在樂高綠油油的稻田底板上，拉著神犁。適合記憶第 2 個知識點。',
      items: [
        {
          id: 'zodiac_item_ox_1',
          name: '翡翠神犁',
          associationText: '一隻勤奮的樂高鋼鐵牛在青草底板上，拉著由綠色松樹配件拼成的神犁。第2順位，任何第2個詞都要想像被老牛的犁狠狠耕土翻出來！',
          locationX: 40,
          locationY: 60,
          legoPart: 'tree'
        }
      ]
    },
    {
      id: 'zodiac_room_tiger',
      name: '03. 寅虎咆哮崖 🐯',
      description: '【定位點：猛虎】猛虎在陡峭懸崖邊咆哮，看守著智慧王座。適合記憶第 3 個知識點。',
      items: [
        {
          id: 'zodiac_item_tiger_1',
          name: '猛虎探險旗',
          associationText: '威風的樂高猛虎站在懸崖邊大吼，王座旁插著一面探險旗幟！第3順位，任何第3個詞都要想像被猛虎一口咬碎，或綁在旗幟上迎風飄揚！',
          locationX: 30,
          locationY: 40,
          legoPart: 'flag'
        }
      ]
    },
    {
      id: 'zodiac_room_rabbit',
      name: '04. 卯兔月影閣 🐰',
      description: '【定位點：玉兔】玉兔在藍色桂樹下搗藥。適合記憶第 4 個知識點。',
      items: [
        {
          id: 'zodiac_item_rabbit_1',
          name: '玉兔皇家皇冠',
          associationText: '可愛的小白兔戴著皇家皇冠，在藍色積木底板拼成的桂樹下，用研缽研磨金粉。第4順位，任何要記的詞都要放進藥缽中搗碎！',
          locationX: 65,
          locationY: 35,
          legoPart: 'crown'
        }
      ]
    },
    {
      id: 'zodiac_room_dragon',
      name: '05. 辰龍騰雲台 🐲',
      description: '【定位點：巨龍】神聖紅龍纏繞在白色石柱，吐出黃色火焰。適合記憶第 5 個知識點。',
      items: [
        {
          id: 'zodiac_item_dragon_1',
          name: '騰龍赤火火箭',
          associationText: '神聖的紅龍纏繞在太空火箭上，吐出象徵創意的黃色樂高火焰。第5順位，任何第5個詞都要想像被這條噴火巨龍帶往太空軌道！',
          locationX: 80,
          locationY: 45,
          legoPart: 'rocket'
        }
      ]
    },
    {
      id: 'zodiac_room_snake',
      name: '06. 巳蛇碧林幽 🐍',
      description: '【定位點：靈蛇】長蛇盤繞在樂高巨型蘑菇上低語。適合記憶第 6 個知識點。',
      items: [
        {
          id: 'zodiac_item_snake_1',
          name: '碧林精靈蛇',
          associationText: '一隻綠色長蛇纏繞在巨型小樹頂部，低語著神秘腦波音樂。第6順位，任何詞會被這條蛇像皮帶一樣死死纏住、動彈不得！',
          locationX: 20,
          locationY: 70,
          legoPart: 'tree'
        }
      ]
    },
    {
      id: 'zodiac_room_horse',
      name: '07. 午馬追風原 🐴',
      description: '【定位點：戰馬】駿馬奔馳在黃沙平原。適合記憶第 7 個知識點. ',
      items: [
        {
          id: 'zodiac_item_horse_1',
          name: '追風飛揚旗',
          associationText: '一匹戴著金色頭盔的戰馬奔馳在塞外平原上。第7順位，第7個要記的詞要想像成是馬背上的馬鞍，馱著你飛奔十萬八千里！',
          locationX: 50,
          locationY: 65,
          legoPart: 'flag'
        }
      ]
    },
    {
      id: 'zodiac_room_goat',
      name: '08. 未羊祥雲谷 🐑',
      description: '【定位點：白羊】白羊在粉紅積木雲朵上嬉戲。適合記憶第 8 個知識點。',
      items: [
        {
          id: 'zodiac_item_goat_1',
          name: '祥瑞白羊冠',
          associationText: '軟綿綿的白羊躺在粉紅色大積木上。第8順位，任何詞會變成香甜的棉花糖，被塞進這隻溫柔白羊的嘴裡！',
          locationX: 75,
          locationY: 25,
          legoPart: 'crown'
        }
      ]
    },
    {
      id: 'zodiac_room_monkey',
      name: '09. 申猴蟠桃園 🐵',
      description: '【定位點：靈猴】靈猴攀爬在樂高果樹，搶奪金黃桃子。適合記憶第 9 個知識點。',
      items: [
        {
          id: 'zodiac_item_monkey_1',
          name: '靈猴金桃積木',
          associationText: '一隻活潑的樂高猴子掛在樹上，把一顆紅色的積木圓盤當成蟠桃在空中拋接。第9順位，第9個詞要想像被這隻頑皮猴子搶走！',
          locationX: 35,
          locationY: 30,
          legoPart: 'brick-red'
        }
      ]
    },
    {
      id: 'zodiac_room_rooster',
      name: '10. 酉雞晨曦台 🐔',
      description: '【定位點：公雞】公雞在城堡最高瞭望塔晨鳴。適合記憶第 10 個知識點。',
      items: [
        {
          id: 'zodiac_item_rooster_1',
          name: '晨曦火箭台',
          associationText: '神氣的公雞站立在城堡最高塔，迎著朝陽高歌。第10順位，第10個要記的詞就像是早晨的鬧鐘，發出雷鳴巨響震醒你！',
          locationX: 60,
          locationY: 55,
          legoPart: 'rocket'
        }
      ]
    },
    {
      id: 'zodiac_room_dog',
      name: '11. 戌狗守望亭 🐶',
      description: '【定位點：神狗】柴犬守在記憶宮殿大門。適合記憶第 11 個知識點。',
      items: [
        {
          id: 'zodiac_item_dog_1',
          name: '忠誠守衛勳章',
          associationText: '一隻戴著棒球帽的柴犬守衛在宮殿大門口。第11順位，任何第11個詞都要想像被這隻神犬叼走，藏進它的秘密狗屋！',
          locationX: 45,
          locationY: 45,
          legoPart: 'minifig-leo'
        }
      ]
    },
    {
      id: 'zodiac_room_pig',
      name: '12. 亥豬福滿殿 🐷',
      description: '【定位點：福豬】福豬在裝滿佳餚的宴會桌旁熟睡。適合記憶第 12 個知識點。',
      items: [
        {
          id: 'zodiac_item_pig_1',
          name: '福滿金杯',
          associationText: '肥嘟嘟的粉紅豬躺在宴會桌旁。第12順位，最後一個詞要想像變成香噴噴的大餐，被福豬一口吞下肚！',
          locationX: 50,
          locationY: 75,
          legoPart: 'crown'
        }
      ]
    }
  ]
};

interface MemoryPalaceViewProps {
  palaces: Palace[];
  setPalaces: React.Dispatch<React.SetStateAction<Palace[]>>;
  spacedCards: SpacedCard[];
  setSpacedCards: React.Dispatch<React.SetStateAction<SpacedCard[]>>;
  onBricksEarned: (count: number) => void;
}

export default function MemoryPalaceView({
  palaces,
  setPalaces,
  spacedCards,
  setSpacedCards,
  onBricksEarned
}: MemoryPalaceViewProps) {
  const [selectedPalaceId, setSelectedPalaceId] = useState<string>(palaces[0]?.id || '');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  
  // Dialog state
  const [showItemForm, setShowItemForm] = useState(false);
  const [clickedCoords, setClickedCoords] = useState<{ x: number; y: number } | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemAssoc, setNewItemAssoc] = useState('');
  const [newItemPart, setNewItemPart] = useState('brick-red');
  const [editingItem, setEditingItem] = useState<PalaceItem | null>(null);

  // New Palace/Room creator state
  const [showPalaceCreator, setShowPalaceCreator] = useState(false);
  const [newPalaceName, setNewPalaceName] = useState('');
  const [newPalaceTheme, setNewPalaceTheme] = useState<'castle' | 'city' | 'space' | 'creator'>('castle');

  const [showRoomCreator, setShowRoomCreator] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDesc, setNewRoomDesc] = useState('');

  // Find active palace and room
  const activePalace = palaces.find(p => p.id === selectedPalaceId) || palaces[0];
  if (activePalace && !selectedRoomId && activePalace.rooms.length > 0) {
    setSelectedRoomId(activePalace.rooms[0].id);
  }
  const activeRoom = activePalace?.rooms.find(r => r.id === selectedRoomId) || activePalace?.rooms[0];

  const legoParts = [
    { key: 'brick-red', label: '紅色積木 🧱', color: '#EF4444' },
    { key: 'brick-blue', label: '藍色底板 🟦', color: '#3B82F6' },
    { key: 'brick-yellow', label: '黃色積木 🟨', color: '#FCD34D' },
    { key: 'minifig-leo', label: '積木兄弟公仔 🧑‍🚀', color: '#10B981' },
    { key: 'crown', label: '皇家皇冠 👑', color: '#F59E0B' },
    { key: 'flag', label: '探險旗幟 🚩', color: '#EC4899' },
    { key: 'rocket', label: '太空火箭 🚀', color: '#8B5CF6' },
    { key: 'tree', label: '森林小樹 🌲', color: '#22C55E' },
  ];

  const handleCreatePalace = () => {
    if (!newPalaceName) return;
    const newPalace: Palace = {
      id: `palace_${Date.now()}`,
      name: newPalaceName,
      theme: newPalaceTheme,
      rooms: [
        {
          id: `room_${Date.now()}_1`,
          name: '主控室 / 迎賓大廳',
          description: '樂高城堡的中央大廳，也是建立第一個記憶情境的起點。',
          items: []
        }
      ]
    };
    setPalaces([...palaces, newPalace]);
    setSelectedPalaceId(newPalace.id);
    setSelectedRoomId(newPalace.rooms[0].id);
    setNewPalaceName('');
    setShowPalaceCreator(false);
    onBricksEarned(5); // Award bricks for building a palace!
  };

  const handleCreateRoom = () => {
    if (!newRoomName || !activePalace) return;
    const newRoom: Room = {
      id: `room_${Date.now()}`,
      name: newRoomName,
      description: newRoomDesc || '新建的樂高秘密基地',
      items: []
    };
    const updatedPalaces = palaces.map(p => {
      if (p.id === activePalace.id) {
        return { ...p, rooms: [...p.rooms, newRoom] };
      }
      return p;
    });
    setPalaces(updatedPalaces);
    setSelectedRoomId(newRoom.id);
    setNewRoomName('');
    setNewRoomDesc('');
    setShowRoomCreator(false);
    onBricksEarned(3); // Award 3 bricks
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setClickedCoords({ x, y });
    setEditingItem(null);
    setNewItemName('');
    setNewItemAssoc('');
    setShowItemForm(true);
  };

  const handleSaveItem = () => {
    if (!newItemName || !newItemAssoc || !activePalace || !activeRoom) return;

    if (editingItem) {
      // Edit existing item
      const updatedPalaces = palaces.map(p => {
        if (p.id === activePalace.id) {
          const updatedRooms = p.rooms.map(r => {
            if (r.id === activeRoom.id) {
              const updatedItems = r.items.map(item => {
                if (item.id === editingItem.id) {
                  return {
                    ...item,
                    name: newItemName,
                    associationText: newItemAssoc,
                    legoPart: newItemPart
                  };
                }
                return item;
              });
              return { ...r, items: updatedItems };
            }
            return r;
          });
          return { ...p, rooms: updatedRooms };
        }
        return p;
      });
      setPalaces(updatedPalaces);
    } else if (clickedCoords) {
      // Create new item
      const newItem: PalaceItem = {
        id: `item_${Date.now()}`,
        name: newItemName,
        associationText: newItemAssoc,
        locationX: clickedCoords.x,
        locationY: clickedCoords.y,
        legoPart: newItemPart
      };

      const updatedPalaces = palaces.map(p => {
        if (p.id === activePalace.id) {
          const updatedRooms = p.rooms.map(r => {
            if (r.id === activeRoom.id) {
              return { ...r, items: [...r.items, newItem] };
            }
            return r;
          });
          return { ...p, rooms: updatedRooms };
        }
        return p;
      });
      setPalaces(updatedPalaces);
      onBricksEarned(2); // Award 2 bricks for planting a memory point
    }

    setShowItemForm(false);
    setEditingItem(null);
    setClickedCoords(null);
    setNewItemName('');
    setNewItemAssoc('');
  };

  const handleDeleteItem = (itemId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!activePalace || !activeRoom) return;

    const updatedPalaces = palaces.map(p => {
      if (p.id === activePalace.id) {
        const updatedRooms = p.rooms.map(r => {
          if (r.id === activeRoom.id) {
            return { ...r, items: r.items.filter(item => item.id !== itemId) };
          }
          return r;
        });
        return { ...p, rooms: updatedRooms };
      }
      return p;
    });
    setPalaces(updatedPalaces);
    setShowItemForm(false);
  };

  const handleEditItem = (item: PalaceItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
    setNewItemName(item.name);
    setNewItemAssoc(item.associationText);
    setNewItemPart(item.legoPart);
    setClickedCoords({ x: item.locationX, y: item.locationY });
    setShowItemForm(true);
  };

  // Convert palace items to Spaced Repetition cards!
  const syncToSpacedRepetition = () => {
    if (!activeRoom || activeRoom.items.length === 0) return;

    const newCardsToAdd: SpacedCard[] = [];
    activeRoom.items.forEach(item => {
      // Check if a card already exists for this palace item
      const exists = spacedCards.some(c => c.palaceItemId === item.id);
      if (!exists) {
        newCardsToAdd.push({
          id: `card_${Date.now()}_${item.id}`,
          front: `【記憶宮殿】${activePalace.name} - ${activeRoom.name} 中隱藏的記憶點：\n「${item.name}」`,
          back: `🧱 樂高聯想線索：\n${item.associationText}\n\n（配件類型：${legoParts.find(p => p.key === item.legoPart)?.label || '樂高零件'}）`,
          palaceItemId: item.id,
          interval: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewDate: new Date().toISOString()
        });
      }
    });

    if (newCardsToAdd.length > 0) {
      setSpacedCards([...spacedCards, ...newCardsToAdd]);
      alert(`🎉 成功將 ${newCardsToAdd.length} 個新的宮殿記憶點轉化為間隔重複記憶卡片！\n快去「間隔記憶練習」中進行複習吧！`);
      onBricksEarned(newCardsToAdd.length * 1); // 1 brick per card synced!
    } else {
      alert('💡 這個房間內的所有記憶點皆已建立對應的記憶卡片。');
    }
  };

  const getThemeBackground = (theme: string) => {
    switch (theme) {
      case 'space':
        return 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-indigo-500/40 text-slate-100';
      case 'city':
        return 'bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-50 border-emerald-400/40 text-slate-800';
      case 'creator':
        return 'bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 border-orange-400/40 text-slate-800';
      case 'castle':
      default:
        return 'bg-gradient-to-br from-stone-200 via-stone-100 to-amber-50 border-amber-600/40 text-stone-800';
    }
  };

  const getRoomThemeBackground = (roomId: string, defaultTheme: string) => {
    if (!roomId) return getThemeBackground(defaultTheme);
    if (roomId.includes('rat')) {
      return 'bg-gradient-to-br from-yellow-50 via-amber-50/50 to-orange-100/30 border-amber-400/40 text-amber-900';
    }
    if (roomId.includes('ox')) {
      return 'bg-gradient-to-br from-emerald-50 via-teal-50/50 to-green-100/30 border-emerald-400/40 text-emerald-900';
    }
    if (roomId.includes('tiger')) {
      return 'bg-gradient-to-br from-orange-50 via-amber-50/50 to-red-100/30 border-orange-400/40 text-orange-950';
    }
    if (roomId.includes('rabbit')) {
      return 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 border-indigo-500/30 text-indigo-100';
    }
    if (roomId.includes('dragon')) {
      return 'bg-gradient-to-br from-red-50 via-rose-50/50 to-yellow-100/30 border-rose-400/40 text-rose-900';
    }
    if (roomId.includes('snake')) {
      return 'bg-gradient-to-br from-lime-50 via-emerald-50/50 to-teal-100/30 border-lime-400/40 text-lime-900';
    }
    if (roomId.includes('horse')) {
      return 'bg-gradient-to-br from-amber-50 via-orange-50/50 to-stone-100/30 border-orange-400/40 text-stone-900';
    }
    if (roomId.includes('goat')) {
      return 'bg-gradient-to-br from-pink-50 via-rose-50/50 to-purple-100/30 border-pink-400/40 text-rose-900';
    }
    if (roomId.includes('monkey')) {
      return 'bg-gradient-to-br from-yellow-50 via-lime-50/50 to-emerald-50/30 border-yellow-400/40 text-slate-800';
    }
    if (roomId.includes('rooster')) {
      return 'bg-gradient-to-br from-sky-50 via-amber-50/50 to-blue-50/30 border-sky-400/40 text-slate-800';
    }
    if (roomId.includes('dog')) {
      return 'bg-gradient-to-br from-stone-50 via-amber-50/50 to-stone-100/30 border-stone-400/40 text-stone-800';
    }
    if (roomId.includes('pig')) {
      return 'bg-gradient-to-br from-rose-50 via-red-50/50 to-amber-50/30 border-rose-400/40 text-rose-950';
    }

    return getThemeBackground(defaultTheme);
  };

  const handleLoadZodiacPalace = () => {
    const existing = palaces.find(p => p.id === 'palace_zodiac_golden');
    if (existing) {
      if (window.confirm('已經偵測到「十二生肖黃金記憶宮殿」！是否要重置為預設的十二生肖定位考點？（注意：這會覆蓋此宮殿內現有的自訂修改）')) {
        const updatedPalaces = palaces.map(p => p.id === 'palace_zodiac_golden' ? ZODIAC_PALACE_TEMPLATE : p);
        setPalaces(updatedPalaces);
        setSelectedPalaceId('palace_zodiac_golden');
        if (ZODIAC_PALACE_TEMPLATE.rooms.length > 0) {
          setSelectedRoomId(ZODIAC_PALACE_TEMPLATE.rooms[0].id);
        }
        alert('🎉 十二生肖黃金記憶宮殿已成功重置為預設聯想設定！');
      } else {
        setSelectedPalaceId('palace_zodiac_golden');
        if (existing.rooms.length > 0) {
          setSelectedRoomId(existing.rooms[0].id);
        }
      }
      return;
    }

    const updatedPalaces = [...palaces, ZODIAC_PALACE_TEMPLATE];
    setPalaces(updatedPalaces);
    setSelectedPalaceId(ZODIAC_PALACE_TEMPLATE.id);
    if (ZODIAC_PALACE_TEMPLATE.rooms.length > 0) {
      setSelectedRoomId(ZODIAC_PALACE_TEMPLATE.rooms[0].id);
    }
    onBricksEarned(12); // Award 12 bricks for 12 zodiac animals!
    alert('🎉 恭喜解鎖！已成功為您導入「十二生肖黃金記憶宮殿」！\n系統贈送了您 12 塊樂高大腦積木！快去探索各個生肖定位房間，把學術內容與十二生肖做搞笑拼裝聯想吧！');
  };

  return (
    <div id="memory-palace-tab" className="space-y-6">
      {/* Intro block */}
      <div className="bg-white p-5 rounded-2xl border-4 border-slate-900 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-red-500 text-white rounded-full text-xs font-bold uppercase tracking-wider">
              學員：Bryan 的大腦宮殿工作室
            </span>
            <span className="p-1 px-2.5 bg-amber-500 text-slate-950 rounded-full text-xs font-black uppercase tracking-wider animate-pulse">
              十二生肖定樁法 👑
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-500 fill-yellow-400" />
            樂高十二生肖記憶宮殿
          </h2>
          <p className="text-sm text-slate-500">
            運用強大的空間記憶與生肖定樁定位法！在樂高房間中把關鍵詞（如化學元素、考試單字）幻化為搞笑逗趣的樂高聯想物。十二生肖按順序為大腦提供了 12 個黃金記憶定錨，過目不忘！
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <button
            id="btn-load-zodiac"
            onClick={handleLoadZodiacPalace}
            className="flex-1 md:flex-initial px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border-2 border-amber-500 font-black rounded-xl border-b-4 border-b-amber-600 transition flex items-center justify-center gap-1.5 text-sm shadow"
            title="一鍵解鎖 12 生肖專屬定位房間"
          >
            <Compass className="w-4 h-4 text-amber-600 animate-spin-slow" /> 啟動十二生肖宮殿
          </button>
          <button
            id="btn-add-palace"
            onClick={() => setShowPalaceCreator(true)}
            className="flex-1 md:flex-initial px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl border-b-4 border-slate-950 transition flex items-center justify-center gap-1.5 text-sm"
          >
            <Plus className="w-4 h-4" /> 自建記憶宮殿
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar: Palace list & Room list */}
        <div className="lg:col-span-1 space-y-4">
          {/* Palace selection */}
          <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> 選擇記憶宮殿
            </h3>
            <div className="space-y-1">
              {palaces.map(palace => (
                <button
                  key={palace.id}
                  onClick={() => {
                    setSelectedPalaceId(palace.id);
                    if (palace.rooms.length > 0) {
                      setSelectedRoomId(palace.rooms[0].id);
                    } else {
                      setSelectedRoomId('');
                    }
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold flex items-center justify-between transition ${
                    selectedPalaceId === palace.id
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{palace.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-400/20">
                    {palace.rooms.length} 房
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Room selection */}
          {activePalace && (
            <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Home className="w-3.5 h-3.5" /> 宮殿房間目錄
                </h3>
                <button
                  id="btn-add-room"
                  onClick={() => setShowRoomCreator(true)}
                  className="p-1 text-slate-500 hover:text-red-500 hover:bg-slate-100 rounded"
                  title="新增房間"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {activePalace.rooms.map(room => (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoomId(room.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition ${
                      selectedRoomId === room.id
                        ? 'bg-red-500 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{room.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-300/30">
                      {room.items.length} 點
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Palace Room interactive Canvas & Item listing */}
        <div className="lg:col-span-3 space-y-6">
          {activeRoom ? (
            <div className="space-y-4">
              {/* Palace Info & Quick Tools */}
              <div className="bg-white p-4 rounded-xl border-2 border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-400">目前房間：</span>
                    <h3 className="text-lg font-black text-slate-800">{activeRoom.name}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{activeRoom.description}</p>
                </div>

                <button
                  id="btn-sync-spaced"
                  onClick={syncToSpacedRepetition}
                  disabled={activeRoom.items.length === 0}
                  className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold rounded-xl transition flex items-center justify-center gap-1.5 text-xs shadow hover:shadow-md border-b-4 border-indigo-800"
                >
                  <BookOpen className="w-4 h-4" /> ⚡ 轉化為間隔記憶卡
                </button>
              </div>

              {/* Twelve Zodiac Positioning Compass */}
              {activePalace.id === 'palace_zodiac_golden' && (
                <div className="bg-slate-900 text-white p-4 rounded-2xl border-4 border-slate-950 shadow-md space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <Compass className="w-4 h-4 animate-spin-slow text-amber-400" />
                      十二生肖大腦定位羅盤 (12 Zodiac Anchor Compass)
                    </h4>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full font-mono">
                      大腦定樁定位法
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2">
                    {activePalace.rooms.map((room) => {
                      // Extract zodiac emoji and short name
                      const match = room.name.match(/(\d+)\.\s+(\S+)\s+(\S+)/);
                      const emoji = match ? match[3] : '🧱';
                      const shortName = match ? match[2].slice(2) : room.name.slice(0, 2);
                      const isSelected = selectedRoomId === room.id;
                      const hasItems = room.items.length > 0;

                      return (
                        <button
                          key={room.id}
                          onClick={() => setSelectedRoomId(room.id)}
                          type="button"
                          className={`p-2 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950 font-black scale-105 shadow-md shadow-amber-500/20 ring-2 ring-white'
                              : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                          }`}
                        >
                          <span className="text-2xl mb-1">{emoji}</span>
                          <span className="text-[10px] truncate max-w-full font-bold">{shortName}</span>
                          {hasItems && (
                            <span className={`text-[8px] px-1.5 py-0.2 mt-1 rounded-full ${
                              isSelected ? 'bg-slate-950 text-white font-black' : 'bg-emerald-500/20 text-emerald-400 font-bold'
                            }`}>
                              {room.items.length} 點
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      <strong className="text-amber-400">Bryan & Caden 獨家記憶口訣：</strong>
                      按生肖固定順序（鼠1、牛2、虎3...）依序綁定你所需要記的項目。將生肖與該物件做樂高大碰撞聯想！
                    </span>
                  </p>
                </div>
              )}

              {/* Graphic Canvas */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Eye className="w-4 h-4 text-amber-500" />
                  提示：點擊下方樂高藍圖場景中的任何地方，即可在該角落「埋藏記憶點」：
                </span>
                
                <div 
                  id="palace-interactive-canvas"
                  onClick={handleCanvasClick}
                  className={`w-full aspect-[2/1] rounded-2xl border-4 relative overflow-hidden cursor-crosshair shadow-inner transition duration-300 ${getRoomThemeBackground(activeRoom.id, activePalace.theme)}`}
                  style={{ backgroundImage: 'radial-gradient(#00000010 1px, transparent 1px)', backgroundSize: '16px 16px' }}
                >
                  {/* Visual Zodiac center watermark background */}
                  {activePalace.id === 'palace_zodiac_golden' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06] select-none">
                      <span className="text-[14rem] font-black leading-none">
                        {activeRoom.id.includes('rat') ? '🐭' :
                         activeRoom.id.includes('ox') ? '🐮' :
                         activeRoom.id.includes('tiger') ? '🐯' :
                         activeRoom.id.includes('rabbit') ? '🐰' :
                         activeRoom.id.includes('dragon') ? '🐲' :
                         activeRoom.id.includes('snake') ? '🐍' :
                         activeRoom.id.includes('horse') ? '🐴' :
                         activeRoom.id.includes('goat') ? '🐑' :
                         activeRoom.id.includes('monkey') ? '🐵' :
                         activeRoom.id.includes('rooster') ? '🐔' :
                         activeRoom.id.includes('dog') ? '🐶' : '🐷'}
                      </span>
                    </div>
                  )}

                  {/* Visual LEGO blueprints elements based on theme */}
                  {activePalace.theme === 'castle' && activePalace.id !== 'palace_zodiac_golden' && (
                    <>
                      <div className="absolute top-4 left-6 border-2 border-stone-400/20 p-2 rounded text-[10px] uppercase font-mono select-none">LEGO CASTLE DEFENSE</div>
                      <div className="absolute bottom-4 right-6 border-2 border-stone-400/20 p-2 rounded text-[10px] uppercase font-mono select-none">BRICK AND BLOCK CO.</div>
                      {/* Background decor mockups */}
                      <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-1 bg-stone-400/20 h-2/3" />
                      <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-1 bg-stone-400/20 h-2/3" />
                    </>
                  )}
                  {activePalace.theme === 'space' && activePalace.id !== 'palace_zodiac_golden' && (
                    <>
                      <div className="absolute top-4 left-6 border-2 border-indigo-500/20 p-2 rounded text-[10px] uppercase font-mono text-indigo-300 select-none">SYSTEMS ONLINE: OMNI BASE</div>
                      <div className="absolute bottom-4 right-6 border-2 border-indigo-500/20 p-2 rounded text-[10px] uppercase font-mono text-indigo-300 select-none">ORBITAL VIEWPORT x110</div>
                      {/* space orbits decoration */}
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-indigo-500/10 pointer-events-none" />
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-indigo-500/10 border-dashed pointer-events-none" />
                    </>
                  )}

                  {/* Render Palace Items as pinned bricks */}
                  {activeRoom.items.map(item => {
                    const itemPart = legoParts.find(p => p.key === item.legoPart) || legoParts[0];
                    return (
                      <div
                        key={item.id}
                        onClick={(e) => handleEditItem(item, e)}
                        className="absolute group -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 transition hover:scale-125"
                        style={{ left: `${item.locationX}%`, top: `${item.locationY}%` }}
                      >
                        {/* Lego pin marker */}
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-lg border-2 border-slate-900 animate-bounce"
                          style={{ backgroundColor: itemPart.color }}
                        >
                          {item.legoPart.startsWith('brick') ? '🧱' : item.legoPart === 'minifig-leo' ? '🧑‍🚀' : item.legoPart === 'crown' ? '👑' : item.legoPart === 'flag' ? '🚩' : item.legoPart === 'rocket' ? '🚀' : '🌲'}
                        </div>

                        {/* Hover Tooltip card */}
                        <div className="absolute bottom-11 left-1/2 -translate-x-1/2 w-48 bg-slate-900/95 text-white text-[10px] p-2.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-xl border border-slate-700 z-50">
                          <p className="font-bold border-b border-white/20 pb-1 text-yellow-400">{item.name}</p>
                          <p className="mt-1 text-white/80 line-clamp-3 leading-relaxed">{item.associationText}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Items List */}
              <div className="bg-white p-5 rounded-xl border-2 border-slate-200 shadow-sm">
                <h4 className="text-sm font-black text-slate-800 mb-3 flex items-center gap-1.5">
                  <Map className="w-4 h-4 text-red-500" />
                  目前房間埋藏的記憶清單 ({activeRoom.items.length})
                </h4>

                {activeRoom.items.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    這裡空空如也。請點擊上方場景藍圖中的任意位置，藏入您的第一個記憶點吧！
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeRoom.items.map(item => {
                      const itemPart = legoParts.find(p => p.key === item.legoPart) || legoParts[0];
                      return (
                        <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-amber-400 transition flex items-start gap-3 relative group">
                          <div 
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 border border-slate-300"
                            style={{ backgroundColor: itemPart.color }}
                          >
                            {item.legoPart.startsWith('brick') ? '🧱' : item.legoPart === 'minifig-leo' ? '🧑‍🚀' : item.legoPart === 'crown' ? '👑' : item.legoPart === 'flag' ? '🚩' : item.legoPart === 'rocket' ? '🚀' : '🌲'}
                          </div>

                          <div className="flex-1 min-w-0 pr-6">
                            <h5 className="text-xs font-black text-slate-800 truncate">{item.name}</h5>
                            <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-normal">{item.associationText}</p>
                          </div>

                          <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => handleEditItem(item, e)}
                              className="p-1 hover:bg-slate-200 rounded text-slate-500"
                              title="編輯"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="p-1 hover:bg-red-100 rounded text-red-500"
                              title="刪除"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border-2 border-slate-200 text-center">
              <p className="text-slate-400 text-sm font-medium">請在左側選擇或創建一個房間來開始記憶宮殿。</p>
            </div>
          )}
        </div>
      </div>

      {/* Item Form Modal */}
      {showItemForm && (
        <div id="palace-item-modal" className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border-4 border-slate-900 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-1.5 border-b-2 border-slate-100 pb-3">
              <Sparkles className="w-5 h-5 text-amber-500" />
              {editingItem ? '編輯宮殿記憶積木' : '藏入宮殿記憶積木'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  1. 你要牢記的關鍵詞（例如：鋰元素、英文單字 Apple、明天10點開會）
                </label>
                <input
                  id="palace-item-name"
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="請輸入欲記憶的關鍵詞..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-red-400 text-sm text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  2. 樂高 Brothers 聯想故事情境（發揮想像力！越荒謬好笑越能記住）
                </label>
                <textarea
                  id="palace-item-association"
                  value={newItemAssoc}
                  onChange={(e) => setNewItemAssoc(e.target.value)}
                  placeholder="例：積木弟弟Caden拿著發光的『鋰電池』去電擊發瘋的積木暴龍，暴龍瞬間被融化成一個紅磚！"
                  rows={3}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-red-400 text-xs text-slate-800 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  3. 選擇樂高玩具擺飾零件
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {legoParts.map(part => (
                    <button
                      key={part.key}
                      onClick={() => setNewItemPart(part.key)}
                      type="button"
                      className={`p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition ${
                        newItemPart === part.key
                          ? 'border-slate-800 bg-amber-50 text-slate-900 font-bold scale-105'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-500 text-xs'
                      }`}
                    >
                      <span className="text-xl">
                        {part.key.startsWith('brick') ? '🧱' : part.key === 'minifig-leo' ? '🧑‍🚀' : part.key === 'crown' ? '👑' : part.key === 'flag' ? '🚩' : part.key === 'rocket' ? '🚀' : '🌲'}
                      </span>
                      <span className="text-[8px] truncate max-w-full">{part.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t-2 border-slate-100">
              <button
                id="btn-item-cancel"
                onClick={() => {
                  setShowItemForm(false);
                  setEditingItem(null);
                }}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition text-xs border border-slate-300"
              >
                取消
              </button>
              
              {editingItem && (
                <button
                  id="btn-item-delete"
                  onClick={() => handleDeleteItem(editingItem.id)}
                  className="px-3 py-2 bg-rose-100 hover:bg-rose-200 text-rose-600 font-bold rounded-xl transition text-xs border border-rose-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                id="btn-item-save"
                onClick={handleSaveItem}
                disabled={!newItemName || !newItemAssoc}
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold rounded-xl transition text-xs"
              >
                確定儲存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Palace Creator Modal */}
      {showPalaceCreator && (
        <div id="palace-creator-modal" className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border-4 border-slate-900 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-slate-900 border-b-2 border-slate-100 pb-3">新建樂高記憶宮殿</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">記憶宮殿名稱</label>
                <input
                  id="palace-name"
                  type="text"
                  value={newPalaceName}
                  onChange={(e) => setNewPalaceName(e.target.value)}
                  placeholder="例：樂高國中化學大樓、托福單字積木島..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-red-400 text-sm text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">場景建築主題風格</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'castle', label: '城堡大廳 🏰' },
                    { key: 'city', label: '積木城市廣場 🏙️' },
                    { key: 'space', label: '太空總署基地 🚀' },
                    { key: 'creator', label: '創意積木拼裝區 🎨' }
                  ].map(theme => (
                    <button
                      key={theme.key}
                      onClick={() => setNewPalaceTheme(theme.key as any)}
                      type="button"
                      className={`p-3 rounded-xl border-2 text-left transition ${
                        newPalaceTheme === theme.key
                          ? 'border-slate-800 bg-red-50 text-slate-900 font-bold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600 text-xs'
                      }`}
                    >
                      <span className="text-xs font-bold block">{theme.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t-2 border-slate-100">
              <button
                id="btn-palace-cancel"
                onClick={() => setShowPalaceCreator(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition text-xs border border-slate-300"
              >
                取消
              </button>
              <button
                id="btn-palace-confirm"
                onClick={handleCreatePalace}
                disabled={!newPalaceName}
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold rounded-xl transition text-xs"
              >
                建造宮殿
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Creator Modal */}
      {showRoomCreator && (
        <div id="room-creator-modal" className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border-4 border-slate-900 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-slate-900 border-b-2 border-slate-100 pb-3">新增房間秘密基地</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">房間名稱</label>
                <input
                  id="room-name"
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="例：二樓廚房、機密實驗室、太空發射台"
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-red-400 text-sm text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">房間功能描述</label>
                <input
                  id="room-description"
                  type="text"
                  value={newRoomDesc}
                  onChange={(e) => setNewRoomDesc(e.target.value)}
                  placeholder="例：用來儲藏高中化學週期表前十名元素的極密基地..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-red-400 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t-2 border-slate-100">
              <button
                id="btn-room-cancel"
                onClick={() => setShowRoomCreator(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition text-xs border border-slate-300"
              >
                取消
              </button>
              <button
                id="btn-room-confirm"
                onClick={handleCreateRoom}
                disabled={!newRoomName}
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold rounded-xl transition text-xs"
              >
                建造房間
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
