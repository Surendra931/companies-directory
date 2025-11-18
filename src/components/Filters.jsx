import { Grid, TextField, MenuItem } from "@mui/material";

function Filters({
  search,
  setSearch,
  location,
  setLocation,
  industry,
  setIndustry,
  locations,
  industries
}) {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={4}>
        <TextField
          label="Search by name"
          fullWidth
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          select
          label="Location"
          fullWidth
          value={location}
          onChange={e => setLocation(e.target.value)}
        >
          {locations.map(loc => (
            <MenuItem key={loc} value={loc}>
              {loc}
            </MenuItem>
          ))}
        </TextField>
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          select
          label="Industry"
          fullWidth
          value={industry}
          onChange={e => setIndustry(e.target.value)}
        >
          {industries.map(ind => (
            <MenuItem key={ind} value={ind}>
              {ind}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
    </Grid>
  );
}

export default Filters;
