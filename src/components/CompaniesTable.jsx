import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  Box,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  CircularProgress,
  Paper,
  FormControl,
  Select,
  MenuItem,
  InputLabel
} from "@mui/material";
import TableSortLabel from "@mui/material/TableSortLabel";
import { fetchCompanies } from "../api/companiesApi";
import { useDebounce } from "../hooks/useDebounce";

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) return -1;
  if (b[orderBy] > a[orderBy]) return 1;
  return 0;
}

function getComparator(order, orderBy) {
  return order === "desc"
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
  const stabilized = array.map((el, i) => [el, i]);
  stabilized.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  return stabilized.map((el) => el[0]);
}

const headCells = [
  { id: "name", label: "Company Name" },
  { id: "industry", label: "Industry" },
  { id: "location", label: "Location" },
  { id: "employees", label: "Employees" },
  { id: "website", label: "Website" }
];

export default function CompanyTable() {
  const [companies, setCompanies] = useState([]);
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("name");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const debouncedSearch = useDebounce(searchTerm, 400);

  const [loading, setLoading] = useState(true);
  const [innerLoading, setInnerLoading] = useState(false); 
  const [error, setError] = useState("");

  const cardRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchCompanies();
        setCompanies(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }
    load();
  }, []);

  const scrollToTop = () => {
    setTimeout(() => {
      window.scrollTo({
        top: cardRef.current?.offsetTop - 20,
        behavior: "smooth"
      });
    }, 50);
  };

  const handleRequestSort = (field) => {
    setOrder((prev) => (orderBy === field && prev === "asc" ? "desc" : "asc"));
    setOrderBy(field);
    setInnerLoading(true);
    setTimeout(() => setInnerLoading(false), 300);
    scrollToTop();
  };

  const handlePageChange = (_, newPage) => {
    setPage(newPage);
    scrollToTop();
  };

  const handleRowsChange = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
    scrollToTop();
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(0);
    setInnerLoading(true);
    setTimeout(() => setInnerLoading(false), 400);
    scrollToTop();
  };

  const industries = [...new Set(companies.map((c) => c.industry))];
  const locations = [...new Set(companies.map((c) => c.location))];

  const filtered = useMemo(() => {
    let data = companies;

    if (debouncedSearch) {
      const s = debouncedSearch.toLowerCase();
      data = data.filter(
        (c) =>
          c.name.toLowerCase().includes(s) ||
          c.industry.toLowerCase().includes(s) ||
          c.location.toLowerCase().includes(s)
      );
    }

    if (selectedIndustry) data = data.filter((c) => c.industry === selectedIndustry);
    if (selectedLocation) data = data.filter((c) => c.location === selectedLocation);

    return data;
  }, [companies, debouncedSearch, selectedIndustry, selectedLocation]);

  const sorted = useMemo(
    () => stableSort(filtered, getComparator(order, orderBy)),
    [filtered, order, orderBy]
  );

  const paginated = useMemo(
    () => sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [sorted, page, rowsPerPage]
  );

  if (loading) {
    return (
      <Box sx={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress size={70} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Typography color="error" variant="h6">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        bgcolor: "#f5f5f5",
        p: 2,
        overflowX: "hidden"
      }}
    >
      <Card sx={{ width: "90%", maxWidth: 1100 }} ref={cardRef}>
        <CardContent>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2, alignItems: "center" }}>
            <Typography variant="h6" sx={{ flex: 1 }}>Companies Directory</Typography>

            <TextField
              size="small"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
              sx={{ width: 220 }}
            />

            <FormControl size="small" sx={{ width: 200 }}>
              <InputLabel>Industry</InputLabel>
              <Select
                value={selectedIndustry}
                label="Industry"
                onChange={(e) => handleFilterChange(setSelectedIndustry, e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {industries.map((i) => (
                  <MenuItem key={i} value={i}>{i}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ width: 200 }}>
              <InputLabel>Location</InputLabel>
              <Select
                value={selectedLocation}
                label="Location"
                onChange={(e) => handleFilterChange(setSelectedLocation, e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {locations.map((i) => (
                  <MenuItem key={i} value={i}>{i}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Paper>
            {innerLoading ? (
              <Box sx={{ p: 4, textAlign: "center" }}>
                <CircularProgress size={45} />
              </Box>
            ) : (
              <TableContainer>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      {headCells.map((head) => (
                        <TableCell
                          key={head.id}
                          sortDirection={orderBy === head.id ? order : false}
                          sx={{ whiteSpace: "nowrap", fontWeight: 600 }}
                        >
                          <TableSortLabel
                            active={orderBy === head.id}
                            direction={orderBy === head.id ? order : "asc"}
                            onClick={() => handleRequestSort(head.id)}
                          >
                            {head.label}
                          </TableSortLabel>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginated.map((row) => (
                      <TableRow hover key={row.id}>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{row.name}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{row.industry}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{row.location}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{row.employees}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          <a href={row.website} target="_blank" rel="noreferrer">
                            {row.website}
                          </a>
                        </TableCell>
                      </TableRow>
                    ))}

                    {paginated.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No results found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Box sx={{ display: "flex", justifyContent: "space-between", p: 1 }}>
              <TablePagination
                rowsPerPageOptions={[10, 20, 30]}
                component="div"
                count={sorted.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsChange}
                labelDisplayedRows={() => ""}
                ActionsComponent={() => null}
              />

              <TablePagination
                rowsPerPageOptions={[]}
                component="div"
                count={sorted.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handlePageChange}
                labelRowsPerPage=""
                sx={{
                  "& .MuiTablePagination-selectLabel": { display: "none" },
                  "& .MuiTablePagination-input": { display: "none" }
                }}
              />
            </Box>
          </Paper>
        </CardContent>
      </Card>
    </Box>
  );
}
