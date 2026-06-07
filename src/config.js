module.exports = {
    applicationConfig: { // Konfiguracja aplikacji:
        botToken: "", // Token bota, znajdziesz go na stronie https://discord.com/developers/applications w zakładce BOT.
        mongoURI: "", // Łącze do bazy danych Mongo, możliwość utworzenia darmowej bazy danych na stronie https://account.mongodb.com/.

        guildId: "", // Id serwera na którym jest bot.
    },

    botConfig: { // Konfiguracja bota:
        commandPrefix: "", // Prefix do odpowiedzi od komend bota. Możesz zostawić to puste.
        permissionsPrefix: "bot.", // Prefix do permisji bota. Możesz zostawić to co jest.

        activity: {
            name: "", // Nazwa aktywności bota.
            type: "", // Typ aktywności bota. WATCHING, LISTENING, PLAYING.
        },
    },

    joinConfig: { // Konfiguracja powitań:
        roleId: "", // Id roli, którą otrzymuje użytkownik po dołączeniu.
        channelId: "", // Id kanału, na którym ma być wysyłana wiadomość powitalna.

        /**
         * Placeholdery do description:
         * 
         * {MEMBER} - Ping użytkownika.
         * {GUILDCOUNT} - Liczba użytkowników na serwerze.
         * {SERVER} - Nazwa serwera.
         */
        embed: { // Embed do powitań.
            title: "",
            description:
                "# ```👋 Twój Serwer × WITAMY```\n" +
                "> - Witaj {MEMBER} na serwerze **{SERVER}.**\n" +
                "> - Jesteś naszym **{GUILDCOUNT}** członkiem na serwerze.\n\n" +
                "> - **Mamy nadzieję, że zostaniesz z nami na dłużej.**",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },
    },

    suggestionConfig: { // Konfiguracja propozycji:
        channelId: "", // Id kanału, na który mają być wysyłane propozycja.

        /**
         * Placeholdery do description:
         * 
         * {USER} - Ping użytkownika.
         * {SUGGESTION} - Treść propozycji.
         */
        suggestionEmbed: { // Embed do propozycji.
            title: "",
            description:
                "# ```✍️ Twój Serwer × PROPOZYCJA```\n" +
                "> Propozycja **użytkownika:** {USER}\n" +
                "> **Treść:**\n" +
                "> ```{SUGGESTION}```",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        yes_emoji: "👍", // Emoji dla przycisku "Tak".
        no_emoji: "👎", // Emoji dla przycisku "Nie".
    },

    inviteConfig: { // Konfiguracja zaproszeń:
        channelId: "", // Id kanału, na którym mają być wysyłane powiadomienia.
        vanityCode: "", // Kod vanity potrzebny do placeholdera typu twojserwer.

        /**
         * Placeholdery do description:
         * 
         * {INVITER} - Ping osoby zapraszającej.
         * {USER} - Ping dołączającego użytkownika.
         * {COUNT} - Liczba zaproszeń.
         * {COUNT_FORMATTED} - Liczba zaproszeń w odmienionej formie.
         */
        inviteEmbed: { // Embed do informacji o zaproszeniach.
            title: "",
            description:
                "# ```📩 Twój Serwer × ZAPROSZENIA```\n" +
                "> Użytkownik {INVITER} **zaprosił** użytkownika {USER}\n" +
                "> Posiada teraz **{COUNT_FORMATTED}.**",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        /**
         * Placeholdery do description:
         * 
         * {USER} - Ping dołączającego użytkownika.
         * {VANITY} - Vanity url z prefixem ".gg/".
         */
        vanityEmbed: { // Embed do informacji o dołączeniu z vanity invite.
            title: "",
            description:
                "# ```📩 Twój Serwer × ZAPROSZENIA```\n" +
                "> Użytkownik {USER} **dołączył** korzystając z **{VANITY}.**",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        /**
         * Placeholdery do description:
         * 
         * {USER} - Ping użytkownika.
         * {COUNT} - Liczba zaproszeń.
         */
        commandEmbed: { // Embed do komendy /zaproszenia.
            title: "",
            description:
                "# ```📩 Twój Serwer × ZAPROSZENIA```\n" +
                "> Użytkownik {USER} zaprosił **{COUNT} użytkowników.**",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },
    },

    giveawayConfig: { // Konfiguracja konkursów:
        /**
         * Placeholdery (description):
         * 
         * {USER} - Twórca konkursu.
         * {PRIZE} - Nagroda.
         * {TIME} - Czas trwania konkursu.
         * {WINNERS} - Ilość zwycięzców.
         */
        mainEmbed: { // Embed do konkursu po utworzeniu.
            title: "",
            description:
                "# ```🎉 Twój Serwer × KONKURS```\n" +
                "> - Konkurs na: **{PRIZE}**\n" +
                "> - Jego organizatorem **jest:** {USER}\n\n" +
                "> - Konkurs trwa **do:** {TIME}\n" +
                "> - Ilość wygranych: **{WINNERS}**",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        /**
         * Placeholdery (description):
         * 
         * {USER} - Twórca konkursu.
         * {PRIZE} - Nagroda.
         * {WINNERS} - Zwycięzcy.
         */
        endedEmbed: { // Embed do konkursu po zakończeniu.
            title: "",
            description:
                "# ```🎉 Twój Serwer × KONKURS```\n" +
                "> - Konkurs na: **{PRIZE}**\n" +
                "> - Jego organizatorem **był:** {USER}\n\n" +
                "> - Zwycięzcy: **{WINNERS}**",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        button: { // Konfiguracja przycisku dołączenia:
            name: "🎉 ({VOTES})", // Nazwa przycisku.
            emoji: "", // Emotka opcjonalna.

            ended_name: "🎉 ({VOTES})", // Nazwa przycisku po zakończeniu konkursu.
            ended_emoji: "", // Emotka po zakończeniu konkursu.
        },

        checkButton: { // Konfiguracja przycisku listy uczestników:
            name: "🔍", // Nazwa przycisku.
            emoji: "", // Emotka opcjonalna.

            ended_name: "🔍", // Nazwa przycisku po zakończeniu konkursu.
            ended_emoji: "", // Emotka po zakończeniu konkursu.
        },

        participantsEmbed: { // Embed listy uczestników.
            description: "# ```🔍 Twój Serwer × UCZESTNICY```\n{PARTICIPANTS}",
            color: 0xACA0CF,
        },
    },

    embedConfig: { // Konfiguracja embedów:
        /**
         * Placeholdery:
         * 
         * {OWNER} - Wzmianka właściciela ticketa.
         * {OWNERNAME} - Nick właściciela ticketa.
         * {OWNERID} - ID właściciela ticketa.
         * {CLOSEDBY} - Ticket zamknięty przez.
         */
        transcriptEmbed: { // Embed dla transkrypcji ticketa.
            title: "",
            description:
                "# ```🎫 Twój Serwer × TRANSCRIPT```\n" +
                "> Ticket został utworzony **przez:** {OWNER}\n" +
                "> Ticket został zamknięty **przez:** {CLOSEDBY}",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        ticketEmbed: { // Embed dla panelu ticketa.
            title: "",
            description:
                "# ```🎫 Twój Serwer × TICKET```\n" +
                "> Aby utworzyć ticket, wybierz **kategorię ticketa** z menu poniżej.",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        closeEmbed: { // Embed wysyłany do użytkownika po zamknięciu ticketa.
            title: "",
            description:
                "# ```🎫 Twój Serwer × TICKET ZAMKNIĘTY```\n" +
                "> Twój ticket **został zamknięty.**\n" +
                "> Jeśli masz jakieś pytania, skontaktuj się z nami ponownie.",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },
    },

    ticketSettings: { // Konfiguracja ticketów:
        transcriptId: "", // Id kanału, na który mają być wysyłane transkrypcje ticketów.
    },

    ticketConfig: [ // Konfiguracja ticketów:
        {
            id: "1", // Unikalne ID typu ticketa. Powinno być liczbą od 1 do 25.
            name: "TEST", // Nazwa typu ticketa wyświetlana w menu wyboru.
            description: "Kliknij tutaj, aby utworzyć ticket w tej kategorii.", // Opis typu ticketa wyświetlany w menu wyboru. Możesz zostawić puste.
            emoji: "", // Emoji wyświetlane obok nazwy typu ticketa w menu wyboru. Możesz zostawić puste.

            channelName: "test_{USER}", // Nazwa kanału ticketa, który ma być utworzony. Możesz użyć {USER}, który zostanie zastąpiony nickiem użytkownika.

            roleId: "", // Id roli, która ma mieć dostęp do tego ticketa.
            categoryId: "", // Id kategorii, w której ma być utworzony ticket.

            modalConfig: [ // Konfiguracja formularza w ticketach:
                {
                    id: "1", // Unikalne ID dla modala. Powinno być liczbą od 1 do 5.
                    label: "Jaki masz problem?", // Etykieta dla modala wyświetlana nad polem tekstowym.
                    placeholder: "Przykład: Nie mogę tego skonfigurować.", // Placeholder dla pola tekstowego w modalu.
                    type: "PARAGRAPH", // Typ pola tekstowego w modalu. Może być "PARAGRAPH" (długi tekst) lub "SHORT" (krótki tekst).
                },
            ],

            /**
             * Placeholdery do description:
             * {USER}, {USERNAME}, {USERID}, {CATEGORY}, {1}-{5}
             */
            ticketEmbed: {
                title: "",
                description:
                    "# ```🎫 Twój Serwer × TICKET```\n" +
                    "> Ticket został utworzony **przez:** {USER}\n" +
                    "> Kategoria: **{CATEGORY}**\n\n" +
                    "> **Podaj nam więcej szczegółów:**\n" +
                    "> ```{1}```",
                color: 0xACA0CF,
                image: "",
                footer: "",
                thumbnail: "",
            },
        },
    ],

    langConfig: { // Konfiguracja systemu języków:
        panelEmbed: { // Embed panelu języków.
            title: "",
            description: "# ```🌍 Twój Serwer × JĘZYK```\n> Wybierz język bota dla siebie klikając odpowiedni przycisk poniżej.",
            color: 0xACA0CF,
            image: "",
            thumbnail: "",
            footer: "",
        },

        plButton: { // Przycisk języka polskiego.
            name: "🇵🇱 PL",
            emoji: "",

            roleId: "",
        },

        enButton: { // Przycisk języka angielskiego.
            name: "🇬🇧 EN",
            emoji: "",

            roleId: "",
        },

        ruButton: { // Przycisk języka rosyjskiego.
            name: "🇷🇺 RU",
            emoji: "",

            roleId: "",
        },
    },
};