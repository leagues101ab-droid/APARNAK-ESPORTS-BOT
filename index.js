
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder
} = require("discord.js");

require("dotenv").config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show all OGGY commands"),

  new SlashCommandBuilder()
    .setName("tourney")
    .setDescription("Create a tournament announcement")
    .addStringOption(o =>
      o.setName("name").setDescription("Tournament name").setRequired(true))
    .addStringOption(o =>
      o.setName("prize").setDescription("Prize pool").setRequired(true)),

  new SlashCommandBuilder()
    .setName("scrims")
    .setDescription("Create a scrims announcement")
    .addStringOption(o =>
      o.setName("time").setDescription("Scrims timing").setRequired(true))
    .addStringOption(o =>
      o.setName("map").setDescription("Map name").setRequired(true)),

  new SlashCommandBuilder()
    .setName("register")
    .setDescription("Register your team")
    .addStringOption(o =>
      o.setName("team").setDescription("Team name").setRequired(true)),

  new SlashCommandBuilder()
    .setName("slots")
    .setDescription("Show tournament slots")
    .addIntegerOption(o =>
      o.setName("total").setDescription("Total slots").setRequired(true)),

  new SlashCommandBuilder()
    .setName("match")
    .setDescription("Share match details")
    .addStringOption(o =>
      o.setName("details").setDescription("Match information").setRequired(true))
].map(command => command.toJSON());

client.once("ready", async () => {
  console.log(`${client.user.tag} is online!`);

  const rest = new REST({ version: "10" })
    .setToken(process.env.DISCORD_TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log("OGGY commands registered!");
  } catch (error) {
    console.error(error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const embed = new EmbedBuilder()
    .setColor("#8A2BE2")
    .setFooter({ text: "OGGY ESPORTS BOT" })
    .setTimestamp();

  const name = interaction.commandName;

  if (name === "help") {
    embed.setTitle("OGGY COMMANDS")
      .setDescription(
        "/tourney - Tournament announcement\n" +
        "/scrims - Scrims announcement\n" +
        "/register - Register your team\n" +
        "/slots - Show slots\n" +
        "/match - Match details\n" +
        "/help - All commands"
      );
  }

  else if (name === "tourney") {
    embed.setTitle("🏆 TOURNAMENT ANNOUNCEMENT")
      .addFields(
        { name: "Tournament", value: interaction.options.getString("name") },
        { name: "Prize Pool", value: interaction.options.getString("prize") }
      );
  }

  else if (name === "scrims") {
    embed.setTitle("🎮 DAILY SCRIMS")
      .addFields(
        { name: "Time", value: interaction.options.getString("time") },
        { name: "Map", value: interaction.options.getString("map") }
      );
  }

  else if (name === "register") {
    embed.setTitle("✅ TEAM REGISTRATION")
      .setDescription(
        `Team **${interaction.options.getString("team")}** has been registered!`
      );
  }

  else if (name === "slots") {
    const total = interaction.options.getInteger("total");

    if (total < 1 || total > 100) {
      return interaction.reply({
        content: "Please enter slots between 1 and 100.",
        ephemeral: true
      });
    }

    embed.setTitle("📋 TOURNAMENT SLOTS")
      .setDescription(
        Array.from({ length: total }, (_, i) =>
          `SLOT ${String(i + 1).padStart(2, "0")} - OPEN`
        ).join("\n")
      );
  }

  else if (name === "match") {
    embed.setTitle("⚔️ MATCH DETAILS")
      .setDescription(interaction.options.getString("details"));
  }

  await interaction.reply({ embeds: [embed] });
});

client.login(process.env.DISCORD_TOKEN);
