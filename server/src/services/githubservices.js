async function fetchGithubEvents(user){
    const response = await fetch(`https://api.github.com/users/${user}/events`,{
        headers: {
            "User-Agent" : "node.js",
            "Accept" : "application/vnd.github+json"
        }
    });

    if(!response.ok){
        throw new Error(response.status);
    }

    return response.json();
};

/*app.get("/api/github/:username", async (req, res) => {
  try {
    const events = await fetchGithubEvents(req.params.username);
    res.json(events);
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});*/



export {fetchGithubEvents};
