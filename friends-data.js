// Sample friends data for demonstration
const friendsData = [
    {
        id: 1,
        name: "Alex",
        status: "Playing Mario Kart 7",
        online: true,
        avatar: "A",
        friendCode: "1234-5678-9012",
        currentGame: "Mario Kart 7",
        lastSeen: new Date(),
        games: [
            { name: "Mario Kart 7", icon: "🏎️", playTime: "45 hours" },
            { name: "Pokémon X", icon: "⚡", playTime: "120 hours" },
            { name: "Animal Crossing", icon: "🍃", playTime: "80 hours" },
            { name: "Super Mario 3D Land", icon: "🍄", playTime: "25 hours" }
        ],
        messages: [
            { text: "Hey! Want to race?", sent: false, time: "2 hours ago" },
            { text: "Sure! Starting up Mario Kart now", sent: true, time: "2 hours ago" },
            { text: "Great race! 🏆", sent: false, time: "1 hour ago" }
        ],
        activity: [
            { action: "Started playing Mario Kart 7", time: "2 hours ago" },
            { action: "Completed Luigi's Mansion 2", time: "1 day ago" },
            { action: "Added new Mii", time: "2 days ago" }
        ]
    },
    {
        id: 2,
        name: "Sarah",
        status: "Ready to play!",
        online: true,
        avatar: "S",
        friendCode: "2345-6789-0123",
        currentGame: "Animal Crossing: New Leaf",
        lastSeen: new Date(),
        games: [
            { name: "Animal Crossing", icon: "🍃", playTime: "200 hours" },
            { name: "Style Savvy", icon: "👗", playTime: "60 hours" },
            { name: "Pokémon Y", icon: "⚡", playTime: "95 hours" },
            { name: "Professor Layton", icon: "🎩", playTime: "40 hours" }
        ],
        messages: [
            { text: "Come visit my town! 🏘️", sent: false, time: "3 hours ago" },
            { text: "On my way!", sent: true, time: "3 hours ago" }
        ],
        activity: [
            { action: "Caught a rare fish in Animal Crossing", time: "3 hours ago" },
            { action: "Upgraded house in Animal Crossing", time: "5 hours ago" },
            { action: "Started playing Style Savvy", time: "1 day ago" }
        ]
    },
    {
        id: 3,
        name: "Mike",
        status: "Taking a break",
        online: false,
        avatar: "M",
        friendCode: "3456-7890-1234",
        currentGame: null,
        lastSeen: new Date(Date.now() - 3600000), // 1 hour ago
        games: [
            { name: "Super Smash Bros", icon: "👊", playTime: "150 hours" },
            { name: "Fire Emblem", icon: "⚔️", playTime: "70 hours" },
            { name: "Kid Icarus", icon: "👼", playTime: "35 hours" },
            { name: "Luigi's Mansion 2", icon: "👻", playTime: "28 hours" }
        ],
        messages: [
            { text: "GG! That was intense", sent: false, time: "1 day ago" },
            { text: "Yeah! Your Link is getting really good", sent: true, time: "1 day ago" },
            { text: "Thanks! Been practicing combos", sent: false, time: "1 day ago" }
        ],
        activity: [
            { action: "Went offline", time: "1 hour ago" },
            { action: "Played Super Smash Bros for 2 hours", time: "2 hours ago" },
            { action: "Unlocked new character in Fire Emblem", time: "1 day ago" }
        ]
    },
    {
        id: 4,
        name: "Emma",
        status: "Looking for someone to trade with",
        online: true,
        avatar: "E",
        friendCode: "4567-8901-2345",
        currentGame: "Pokémon X",
        lastSeen: new Date(),
        games: [
            { name: "Pokémon X", icon: "⚡", playTime: "180 hours" },
            { name: "Pokémon Y", icon: "⚡", playTime: "160 hours" },
            { name: "Mario & Luigi", icon: "👬", playTime: "45 hours" },
            { name: "Kirby", icon: "🌸", playTime: "30 hours" }
        ],
        messages: [],
        activity: [
            { action: "Caught a shiny Pokémon!", time: "30 minutes ago" },
            { action: "Completed Elite Four", time: "2 days ago" },
            { action: "Started new adventure in Pokémon X", time: "1 week ago" }
        ]
    },
    {
        id: 5,
        name: "Chris",
        status: "Busy with homework",
        online: false,
        avatar: "C",
        friendCode: "5678-9012-3456",
        currentGame: null,
        lastSeen: new Date(Date.now() - 7200000), // 2 hours ago
        games: [
            { name: "Zelda: A Link Between Worlds", icon: "🗡️", playTime: "60 hours" },
            { name: "Mario Tennis", icon: "🎾", playTime: "25 hours" },
            { name: "Paper Mario", icon: "📄", playTime: "40 hours" },
            { name: "Donkey Kong", icon: "🐵", playTime: "35 hours" }
        ],
        messages: [
            { text: "Can't play tonight, got a test tomorrow 📚", sent: false, time: "2 hours ago" },
            { text: "No worries! Good luck with your test!", sent: true, time: "2 hours ago" }
        ],
        activity: [
            { action: "Went offline to study", time: "2 hours ago" },
            { action: "Completed dungeon in Zelda", time: "3 hours ago" },
            { action: "Found secret area in Paper Mario", time: "1 day ago" }
        ]
    }
];

// Sample groups data
const groupsData = [
    {
        id: 1,
        name: "Racing Champions",
        members: [1, 2], // Alex and Sarah
        description: "Mario Kart racers unite!"
    },
    {
        id: 2,
        name: "Pokémon Trainers",
        members: [2, 4], // Sarah and Emma
        description: "Gotta catch 'em all!"
    },
    {
        id: 3,
        name: "Adventure Squad",
        members: [1, 3, 5], // Alex, Mike, and Chris
        description: "RPG enthusiasts"
    }
];

// Export data for use in main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { friendsData, groupsData };
}
