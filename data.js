var APP_DATA = {
  "scenes": [
    {
      "id": "0-scene-1",
      "name": "SCENE 1",
      "levels": [
        {
          "tileSize": 256,
          "size": 256,
          "fallbackOnly": true
        },
        {
          "tileSize": 512,
          "size": 512
        }
      ],
      "faceSize": 152.5,
      "initialViewParameters": {
        "yaw": -1.604359295296785,
        "pitch": -0.003813585006209763,
        "fov": 1.335888521808506
      },
      "linkHotspots": [
        {
          "yaw": 3.0118590746317393,
          "pitch": 0.021259546228057147,
          "rotation": 0,
          "target": "1-scene-2"
        }
      ],
      "infoHotspots": [],
      "dimmerHotspots": [
        {
          "yaw": -0.5,
          "pitch": 0.2,
          "title": "Main Light Control"
        }
      ]
    },
    {
      "id": "1-scene-2",
      "name": "SCENE 2",
      "levels": [
        {
          "tileSize": 256,
          "size": 256,
          "fallbackOnly": true
        },
        {
          "tileSize": 512,
          "size": 512
        },
        {
          "tileSize": 512,
          "size": 1024
        },
        {
          "tileSize": 512,
          "size": 2048
        }
      ],
      "faceSize": 1379.5,
      "initialViewParameters": {
        "yaw": 1.9176913854619047,
        "pitch": 0.17577480550113123,
        "fov": 1.335888521808506
      },
      "linkHotspots": [
        {
          "yaw": 2.2350926862635214,
          "pitch": 0.141319029339547,
          "rotation": 6.283185307179586,
          "target": "0-scene-1"
        }
      ],
      "infoHotspots": [
        {
          "yaw": -2.600646615930568,
          "pitch": -0.16270794681266665,
          "title": "Title",
          "text": "Text"
        }
      ],
      "dimmerHotspots": [
        {
          "yaw": 0.8,
          "pitch": 0.1,
          "title": "Entrance Light"
        }
      ]
    }
  ],
  "name": "SAMPLE TEST",
  "settings": {
    "mouseViewMode": "drag",
    "autorotateEnabled": false,
    "fullscreenButton": false,
    "viewControlButtons": false,
    "dimmerEnabled": true
  },
  "dimmerSettings": {
    "wsUrl": "wss://demo.lumihomepro1.com/api/websocket",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiIzNGNlNThiNDk1Nzk0NDVmYjUxNzE2NDA0N2Q0MGNmZCIsImlhdCI6MTc2NTM0NzQ5MSwiZXhwIjoyMDgwNzA3NDkxfQ.Se5PGwx0U9aqyVRnD1uwvCv3F-aOE8H53CKA5TqsV7U",
    "lightEntityId": "light.pantry_cct_lighr_exp_room_entrance_light"
  }
};